import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  resampleNearestCenter,
  removeExteriorBgFloodFill,
  isChromaGreen,
  cleanExteriorOutline,
  hexToRgb,
} from './build-assets.mjs';

const SRC_DIR = path.resolve('assets-raw/tmp/imagens_updated');
const GEN_DIR = path.resolve('assets-raw/generated');
const ICON_DIR = path.resolve('public/icons');

const OUTLINE = [24, 20, 37]; // #181425
const CHROMA = [0, 255, 0, 255];

function srcFile(name) {
  const p = path.join(SRC_DIR, name);
  if (!fs.existsSync(p)) {
    throw new Error(`Missing updated image: ${p}`);
  }
  return p;
}

function normalizePortraitBgToNavy(buf, w, h) {
  const out = new Uint8Array(buf);
  const isBg = (r, g, b) => {
    // Match #181425 navy or #222224 dark charcoal background (never warm skin/brown hair)
    const navyDist = (r - 24) ** 2 + (g - 20) ** 2 + (b - 37) ** 2;
    const isDarkNeutral = r < 58 && g < 58 && b < 64 && Math.max(r, g, b) - Math.min(r, g, b) < 16;
    return navyDist < 550 || isDarkNeutral;
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (out[p + 3] === 0 || isBg(out[p], out[p + 1], out[p + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    const p = idx * 4;
    out[p] = OUTLINE[0];
    out[p + 1] = OUTLINE[1];
    out[p + 2] = OUTLINE[2];
    out[p + 3] = 255;

    if (x > 0) tryPush(x - 1, y);
    if (x + 1 < w) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y + 1 < h) tryPush(x, y + 1);
  }

  // Enforce clean 4px outer border
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < 4 || y < 4 || x >= w - 4 || y >= h - 4) {
        const p = (y * w + x) * 4;
        out[p] = OUTLINE[0];
        out[p + 1] = OUTLINE[1];
        out[p + 2] = OUTLINE[2];
        out[p + 3] = 255;
      }
    }
  }
  return out;
}

async function importCutscenes() {
  const map = [
    ['cap1_praia_restinga_updated.jpeg', 'cap1_praia_restinga.png'],
    ['cap2_penhasco_gahoole_updated.jpeg', 'cap2_penhasco_gahoole.png'],
    ['cap3_lapush_bioluminescencia.jpeg', 'cap3_lapush_bioluminescencia.png'],
    ['cap4_palco_bandas_updated.jpeg', 'cap4_palco_bandas.png'],
    ['cap_lotr_terra_media_updated.jpeg', 'cap_lotr_terra_media.png'],
    ['cap5_verona_sacada_updated.jpeg', 'cap5_verona_sacada.png'],
    ['cap6_pier_12jan_updated.jpeg', 'cap6_pier_12jan.png'],
  ];

  for (const [srcName, dstName] of map) {
    const { data, info } = await sharp(srcFile(srcName)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const snapped = resampleNearestCenter(data, info.width, info.height, 540, 960, { fit: 'cover' });
    await sharp(Buffer.from(snapped), { raw: { width: 540, height: 960, channels: 4 } })
      .png({ compressionLevel: 9 })
      .toFile(path.join(GEN_DIR, dstName));
  }
  console.log('✓ Imported 7 updated 9:16 cutscenes (540x960 nearest-center)');
}

async function importNathalia4Dir() {
  const { data, info } = await sharp(srcFile('dir_nath_updated.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const snapped = resampleNearestCenter(data, info.width, info.height, 1024, 1024, { fit: 'cover' });
  await sharp(Buffer.from(snapped), { raw: { width: 1024, height: 1024, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(GEN_DIR, 'nathalia_4dir_sheet.png'));
  console.log('✓ Imported dir_nath_updated.jpeg -> nathalia_4dir_sheet.png (1024x1024)');
}

async function importOverworldSprites1() {
  const { data: baseData, info: baseInfo } = await sharp(srcFile('bonecos_updated.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const sheetBuf = resampleNearestCenter(baseData, baseInfo.width, baseInfo.height, 1024, 1024, { fit: 'cover' });

  // Extract standalone boneco_bruno_updated.jpeg into cell [0] (256x256 on pure #00FF00)
  const { data: brData, info: brInfo } = await sharp(srcFile('boneco_bruno_updated.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const brBuf = new Uint8Array(brData);
  removeExteriorBgFloodFill(brBuf, brInfo.width, brInfo.height, isChromaGreen, true);

  let minX = brInfo.width;
  let minY = brInfo.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < brInfo.height; y++) {
    for (let x = 0; x < brInfo.width; x++) {
      if (brBuf[(y * brInfo.width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const crop = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((minY + y) * brInfo.width + (minX + x)) * 4;
      const di = (y * cw + x) * 4;
      crop[di] = brBuf[si];
      crop[di + 1] = brBuf[si + 1];
      crop[di + 2] = brBuf[si + 2];
      crop[di + 3] = brBuf[si + 3];
    }
  }

  const brFit = resampleNearestCenter(crop, cw, ch, 224, 236, { fit: 'contain' });
  const cellBuf = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < cellBuf.length; i += 4) {
    cellBuf[i] = CHROMA[0];
    cellBuf[i + 1] = CHROMA[1];
    cellBuf[i + 2] = CHROMA[2];
    cellBuf[i + 3] = CHROMA[3];
  }
  const ox = 16;
  const oy = 10;
  for (let y = 0; y < 236; y++) {
    for (let x = 0; x < 224; x++) {
      const si = (y * 224 + x) * 4;
      if (brFit[si + 3] === 0) continue;
      const di = ((oy + y) * 256 + (ox + x)) * 4;
      cellBuf[di] = brFit[si];
      cellBuf[di + 1] = brFit[si + 1];
      cellBuf[di + 2] = brFit[si + 2];
      cellBuf[di + 3] = 255;
    }
  }

  const brCellPng = await sharp(Buffer.from(cellBuf), { raw: { width: 256, height: 256, channels: 4 } })
    .png()
    .toBuffer();

  await sharp(Buffer.from(sheetBuf), { raw: { width: 1024, height: 1024, channels: 4 } })
    .composite([{ input: brCellPng, left: 0, top: 0 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(GEN_DIR, 'overworld_sprites_1.png'));
  console.log('✓ Imported bonecos_updated.jpeg + boneco_bruno_updated.jpeg -> overworld_sprites_1.png');
}

async function fixCaetanoOverworldSprite() {
  // Derive cell [0] (caetano_astra_idle) from cell [5] (vitor_qeva_idle) in overworld_sprites_3.png
  // so Caetano shares the exact rounded 16-bit chibi anatomy of the band, adding blonde front streaks,
  // white tee, and chimarrão cuia.
  const ow3Path = path.join(GEN_DIR, 'overworld_sprites_3.png');
  const meta = await sharp(ow3Path).metadata();
  const cw = Math.floor(meta.width / 4);
  const ch = Math.floor(meta.height / 3);
  const { data } = await sharp(ow3Path)
    .extract({ left: 1 * cw, top: 1 * ch, width: cw, height: ch })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buf = new Uint8Array(data);
  const scale = Math.round(cw / 64);
  for (let y = 0; y < ch; y++) {
    const sy = Math.floor(y / scale);
    for (let x = 0; x < cw; x++) {
      const sx = Math.floor(x / scale);
      const i = (y * cw + x) * 4;
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      // Skip green background
      if (isChromaGreen(r, g, b)) continue;
      // Add blonde front streaks on hair side locks
      if (sy >= 16 && sy <= 31 && ((sx >= 21 && sx <= 23) || (sx >= 40 && sx <= 42)) && r < 70 && g < 70 && b < 90) {
        buf[i] = 254;
        buf[i + 1] = 174;
        buf[i + 2] = 52;
      }
      // Recolor dark jacket torso -> crisp cream/white tee
      if (sy >= 34 && sy <= 45 && sx >= 24 && sx <= 39 && r < 75 && g < 75 && b < 95 && !(r < 32 && g < 28 && b < 45)) {
        buf[i] = 234;
        buf[i + 1] = 212;
        buf[i + 2] = 170;
      }
      // Remove bass guitar neck protruding right
      if (sx >= 43 && sy >= 30 && sy <= 45) {
        buf[i] = CHROMA[0];
        buf[i + 1] = CHROMA[1];
        buf[i + 2] = CHROMA[2];
        buf[i + 3] = 255;
      }
    }
  }
  // Draw chimarrão cuia on right hand (sx 40..44, sy 39..44)
  for (let y = 0; y < ch; y++) {
    const sy = Math.floor(y / scale);
    for (let x = 0; x < cw; x++) {
      const sx = Math.floor(x / scale);
      const i = (y * cw + x) * 4;
      if (sx >= 40 && sx <= 44 && sy >= 39 && sy <= 44) {
        const isRim = sx === 40 || sx === 44 || sy === 44;
        const isYerba = sy === 39 && sx >= 41 && sx <= 43;
        if (isRim) {
          buf[i] = 24; buf[i + 1] = 20; buf[i + 2] = 37; buf[i + 3] = 255;
        } else if (isYerba) {
          buf[i] = 99; buf[i + 1] = 199; buf[i + 2] = 77; buf[i + 3] = 255;
        } else {
          buf[i] = 115; buf[i + 1] = 62; buf[i + 2] = 57; buf[i + 3] = 255;
        }
      } else if (sx === 43 && sy >= 36 && sy <= 38) {
        buf[i] = 192; buf[i + 1] = 203; buf[i + 2] = 220; buf[i + 3] = 255;
      }
    }
  }

  const cellPng = await sharp(Buffer.from(buf), { raw: { width: cw, height: ch, channels: 4 } }).png().toBuffer();
  const updated = await sharp(ow3Path)
    .ensureAlpha()
    .composite([{ input: cellPng, left: 0, top: 0 }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  fs.writeFileSync(ow3Path, updated);
  console.log('✓ Fixed caetano_astra_idle in overworld_sprites_3.png');
}

async function importPortraits() {
  // 1. portraits_sheet_1.png: cells [0..3] from rostos_nath_updated.jpeg (4096x1024), cell [7] from bruno_rindo_updated.jpeg
  const s1Path = path.join(GEN_DIR, 'portraits_sheet_1.png');
  const s1Composites = [];

  const { data: nathData, info: nathInfo } = await sharp(srcFile('rostos_nath_updated.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const nCellW = Math.floor(nathInfo.width / 4);
  for (let c = 0; c < 4; c++) {
    const { data, info } = await sharp(Buffer.from(nathData), {
      raw: { width: nathInfo.width, height: nathInfo.height, channels: 4 },
    })
      .extract({ left: c * nCellW, top: 0, width: nCellW, height: nathInfo.height })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const snapped = resampleNearestCenter(data, info.width, info.height, 256, 256, { fit: 'cover' });
    const cleaned = normalizePortraitBgToNavy(snapped, 256, 256);
    const png = await sharp(Buffer.from(cleaned), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    s1Composites.push({ input: png, left: c * 256, top: 0 });
  }

  {
    const { data, info } = await sharp(srcFile('bruno_rindo_updated.jpeg'))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const snapped = resampleNearestCenter(data, info.width, info.height, 256, 256, { fit: 'cover' });
    const cleaned = normalizePortraitBgToNavy(snapped, 256, 256);
    const png = await sharp(Buffer.from(cleaned), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    s1Composites.push({ input: png, left: 3 * 256, top: 1 * 256 });
  }

  const s1Updated = await sharp(s1Path).ensureAlpha().composite(s1Composites).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(s1Path, s1Updated);

  // 2. portraits_sheet_2.png: cell [9] from álvaro_rosto_updated.jpeg, cell [11] from rosto_warpaint.jpeg
  const s2Path = path.join(GEN_DIR, 'portraits_sheet_2.png');
  const s2Composites = [];
  for (const [fname, col, row] of [
    ['álvaro_rosto_updated.jpeg', 1, 2],
    ['rosto_warpaint.jpeg', 3, 2],
  ]) {
    const { data, info } = await sharp(srcFile(fname)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const snapped = resampleNearestCenter(data, info.width, info.height, 256, 256, { fit: 'cover' });
    const cleaned = normalizePortraitBgToNavy(snapped, 256, 256);
    const png = await sharp(Buffer.from(cleaned), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    s2Composites.push({ input: png, left: col * 256, top: row * 256 });
  }
  const s2Updated = await sharp(s2Path).ensureAlpha().composite(s2Composites).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(s2Path, s2Updated);

  // 3. portraits_sheet_3.png: cells [12..15] from caetano e integrantes qeva.jpeg (4096x1024)
  const s3Path = path.join(GEN_DIR, 'portraits_sheet_3.png');
  const s3Composites = [];
  const { data: qData, info: qInfo } = await sharp(srcFile('caetano e integrantes qeva.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const qCellW = Math.floor(qInfo.width / 4);
  for (let c = 0; c < 4; c++) {
    const { data, info } = await sharp(Buffer.from(qData), {
      raw: { width: qInfo.width, height: qInfo.height, channels: 4 },
    })
      .extract({ left: c * qCellW, top: 0, width: qCellW, height: qInfo.height })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const snapped = resampleNearestCenter(data, info.width, info.height, 256, 256, { fit: 'cover' });
    const cleaned = normalizePortraitBgToNavy(snapped, 256, 256);
    const png = await sharp(Buffer.from(cleaned), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    s3Composites.push({ input: png, left: c * 256, top: 3 * 256 });
  }
  const s3Updated = await sharp(s3Path).ensureAlpha().composite(s3Composites).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(s3Path, s3Updated);

  console.log('✓ Imported updated portraits into portraits_sheet_1, 2, and 3');
}

async function importPolaroidPhotos() {
  const ksPath = path.join(GEN_DIR, 'keepsakes_all_grid.png');
  const meta = await sharp(ksPath).metadata();
  const cw = Math.floor(meta.width / 4); // 624
  const ch = Math.floor(meta.height / 4); // 416
  const innerW = cw - 64; // 560
  const innerH = ch - 68; // 348

  const specs = [
    { cellIdx: 7, file: 'cap1_praia_restinga_updated.jpeg', topPct: 0.42, heightPct: 0.36 },
    { cellIdx: 8, file: 'cap2_penhasco_gahoole_updated.jpeg', topPct: 0.25, heightPct: 0.36 },
    { cellIdx: 9, file: 'cap3_lapush_bioluminescencia.jpeg', topPct: 0.40, heightPct: 0.44 },
    { cellIdx: 10, file: 'cap4_palco_bandas_updated.jpeg', topPct: 0.31, heightPct: 0.38 },
    { cellIdx: 11, file: 'cap5_verona_sacada_updated.jpeg', topPct: 0.42, heightPct: 0.40 },
    { cellIdx: 12, file: 'cap6_pier_12jan_updated.jpeg', topPct: 0.21, heightPct: 0.54 },
    { cellIdx: 13, file: 'cap_lotr_terra_media_updated.jpeg', topPct: 0.32, heightPct: 0.40 },
  ];

  const composites = [];
  for (const spec of specs) {
    const { data, info } = await sharp(srcFile(spec.file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const cropTop = Math.max(0, Math.round(info.height * spec.topPct));
    const cropH = Math.min(info.height - cropTop, Math.round(info.height * spec.heightPct));
    const { data: band, info: bInfo } = await sharp(Buffer.from(data), {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .extract({ left: 0, top: cropTop, width: info.width, height: cropH })
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Downsample to 280x174 pixel grid then exact 2x upscale to 560x348 for crisp pixel-art Polaroids
    const half = resampleNearestCenter(band, bInfo.width, bInfo.height, innerW / 2, innerH / 2, { fit: 'cover' });
    const inner = new Uint8Array(innerW * innerH * 4);
    for (let y = 0; y < innerH; y++) {
      const sy = y >> 1;
      for (let x = 0; x < innerW; x++) {
        const sx = x >> 1;
        const si = (sy * (innerW / 2) + sx) * 4;
        const di = (y * innerW + x) * 4;
        inner[di] = half[si];
        inner[di + 1] = half[si + 1];
        inner[di + 2] = half[si + 2];
        inner[di + 3] = 255;
      }
    }

    const cellBuf = new Uint8Array(cw * ch * 4);
    const fillRect = (x0, y0, rw, rh, rgba) => {
      for (let y = y0; y < y0 + rh; y++) {
        for (let x = x0; x < x0 + rw; x++) {
          const i = (y * cw + x) * 4;
          cellBuf[i] = rgba[0];
          cellBuf[i + 1] = rgba[1];
          cellBuf[i + 2] = rgba[2];
          cellBuf[i + 3] = rgba[3];
        }
      }
    };
    fillRect(0, 0, cw, ch, [244, 240, 232, 255]);
    fillRect(0, 0, cw, 18, [24, 20, 37, 255]);
    fillRect(0, ch - 18, cw, 18, [24, 20, 37, 255]);
    fillRect(0, 0, 18, ch, [24, 20, 37, 255]);
    fillRect(cw - 18, 0, 18, ch, [24, 20, 37, 255]);

    const innerPng = await sharp(Buffer.from(inner), { raw: { width: innerW, height: innerH, channels: 4 } })
      .png()
      .toBuffer();
    const cellPng = await sharp(Buffer.from(cellBuf), { raw: { width: cw, height: ch, channels: 4 } })
      .composite([{ input: innerPng, left: 32, top: 32 }])
      .png()
      .toBuffer();

    const col = spec.cellIdx % 4;
    const row = Math.floor(spec.cellIdx / 4);
    composites.push({ input: cellPng, left: col * cw, top: row * ch });
  }

  const updated = await sharp(ksPath).ensureAlpha().composite(composites).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(ksPath, updated);
  console.log('✓ Synced 7 Polaroid album photos (photo_1..photo_7) with updated chapter scenes');
}

async function importTreatySignProp() {
  const propsPath = path.join(GEN_DIR, 'scene_props_sheet.png');
  const { data, info } = await sharp(srcFile('placa_tratado_vampiros_e_lobos_updated.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buf = new Uint8Array(data);
  removeExteriorBgFloodFill(buf, info.width, info.height, isChromaGreen, true);

  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (buf[(y * info.width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const crop = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((minY + y) * info.width + (minX + x)) * 4;
      const di = (y * cw + x) * 4;
      crop[di] = buf[si];
      crop[di + 1] = buf[si + 1];
      crop[di + 2] = buf[si + 2];
      crop[di + 3] = buf[si + 3];
    }
  }

  const fit = resampleNearestCenter(crop, cw, ch, 46, 46, { fit: 'contain' });
  const cell = new Uint8Array(48 * 48 * 4);
  for (let y = 0; y < 46; y++) {
    for (let x = 0; x < 46; x++) {
      const si = (y * 46 + x) * 4;
      const di = ((y + 1) * 48 + (x + 1)) * 4;
      cell[di] = fit[si];
      cell[di + 1] = fit[si + 1];
      cell[di + 2] = fit[si + 2];
      cell[di + 3] = fit[si + 3];
    }
  }
  cleanExteriorOutline(cell, 48, 48, { restoreOutline: true });

  // Clear old cell (col=0, row=2 -> x=0, y=96, 48x48) before placing new sign
  const { data: sheetData, info: sheetInfo } = await sharp(propsPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const sheetBuf = new Uint8Array(sheetData);
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const si = (y * 48 + x) * 4;
      const di = ((96 + y) * sheetInfo.width + x) * 4;
      sheetBuf[di] = cell[si];
      sheetBuf[di + 1] = cell[si + 1];
      sheetBuf[di + 2] = cell[si + 2];
      sheetBuf[di + 3] = cell[si + 3];
    }
  }
  await sharp(Buffer.from(sheetBuf), { raw: { width: sheetInfo.width, height: sheetInfo.height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(propsPath);
  console.log('✓ Imported placa_tratado_vampiros_e_lobos_updated.jpeg -> scene_props_sheet.png');
}

async function importGameIcons() {
  const { data, info } = await sharp(srcFile('ícone do jogo_updated.jpeg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const icon256 = resampleNearestCenter(data, info.width, info.height, 256, 256, { fit: 'cover' });
  const icon512 = new Uint8Array(512 * 512 * 4);
  for (let y = 0; y < 512; y++) {
    const sy = y >> 1;
    for (let x = 0; x < 512; x++) {
      const sx = x >> 1;
      const si = (sy * 256 + sx) * 4;
      const di = (y * 512 + x) * 4;
      icon512[di] = icon256[si];
      icon512[di + 1] = icon256[si + 1];
      icon512[di + 2] = icon256[si + 2];
      icon512[di + 3] = 255;
    }
  }
  const icon192 = resampleNearestCenter(icon256, 256, 256, 192, 192, { fit: 'cover' });

  await sharp(Buffer.from(icon512), { raw: { width: 512, height: 512, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ICON_DIR, 'icon-512.png'));
  await sharp(Buffer.from(icon192), { raw: { width: 192, height: 192, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(path.join(ICON_DIR, 'icon-192.png'));
  console.log('✓ Imported ícone do jogo_updated.jpeg -> public/icons/icon-512.png & icon-192.png');
}

async function main() {
  await importCutscenes();
  await importNathalia4Dir();
  await importOverworldSprites1();
  await fixCaetanoOverworldSprite();
  await importPortraits();
  await importPolaroidPhotos();
  await importTreatySignProp();
  await importGameIcons();
  console.log('✓ All 18 updated images imported into masters & icons.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
