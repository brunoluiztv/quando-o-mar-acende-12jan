import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import { scale2xBuf } from './soren-sprites.mjs';

const GEN_DIR = path.resolve('assets-raw/generated');
const CHROMA = [0, 255, 0, 255];
const OUTLINE = [24, 20, 37, 255];

function scale2xTimes(buf, w, h, times) {
  let cur = new Uint8Array(buf);
  let cw = w;
  let ch = h;
  for (let i = 0; i < times; i++) {
    cur = scale2xBuf(cur, cw, ch);
    cw *= 2;
    ch *= 2;
  }
  return { buf: cur, w: cw, h: ch };
}

function fitInSquareCell(src, sw, sh, cellSize, bgRgba) {
  const out = new Uint8Array(cellSize * cellSize * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = bgRgba[0];
    out[i + 1] = bgRgba[1];
    out[i + 2] = bgRgba[2];
    out[i + 3] = bgRgba[3];
  }
  const scale = Math.min((cellSize - 16) / sw, (cellSize - 16) / sh);
  const dw = Math.max(1, Math.round(sw * scale));
  const dh = Math.max(1, Math.round(sh * scale));
  const ox = Math.floor((cellSize - dw) / 2);
  const oy = Math.floor((cellSize - dh) / 2);

  for (let dy = 0; dy < dh; dy++) {
    const sy = Math.min(sh - 1, Math.floor(((dy + 0.5) / dh) * sh));
    for (let dx = 0; dx < dw; dx++) {
      const sx = Math.min(sw - 1, Math.floor(((dx + 0.5) / dw) * sw));
      const si = (sy * sw + sx) * 4;
      if (src[si + 3] < 128) continue;
      const di = ((oy + dy) * cellSize + (ox + dx)) * 4;
      out[di] = src[si];
      out[di + 1] = src[si + 1];
      out[di + 2] = src[si + 2];
      out[di + 3] = 255;
    }
  }
  return out;
}

async function extractGitAtlasSprite(rev, key) {
  const atlasBuf = execSync(`git show ${rev}:public/assets/sprites/characters_atlas.webp`, { maxBuffer: 20 * 1024 * 1024 });
  const meta = JSON.parse(execSync(`git show ${rev}:src/generated/characters_atlas.json`, { encoding: 'utf8' }));
  const f = meta.frames[key]?.[0];
  if (!f) throw new Error(`Missing ${key} in ${rev}`);
  const { data } = await sharp(atlasBuf)
    .extract({ left: f.x, top: f.y, width: f.w, height: f.h })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { buf: new Uint8Array(data), w: f.w, h: f.h };
}

function buildOrganicBandDrummer(conradBuf, w, h) {
  // Derive organic Astra Centauri drummer from Conrad's crisp rounded chibi anatomy
  // Recolor gradient shirt -> dark charcoal indie tee + olive/slate cuffs, slightly warmer dark hair
  const out = new Uint8Array(conradBuf);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (out[i + 3] === 0) continue;
      const r = out[i], g = out[i + 1], b = out[i + 2];
      // Shirt area (white/cyan shirt -> dark charcoal/indigo indie tee)
      if (y >= 24 && y <= 37) {
        if (b > 175 && r < 140) {
          // cyan stripe -> slate blue
          out[i] = 58; out[i + 1] = 68; out[i + 2] = 102;
        } else if (r > 200 && g > 200 && b > 200 && x >= 11 && x <= 28) {
          // white tee -> charcoal #262b44 / #3a4466
          out[i] = y < 30 ? 58 : 38;
          out[i + 1] = y < 30 ? 68 : 43;
          out[i + 2] = y < 30 ? 102 : 68;
        }
      }
      // Hair slightly darker chestnut
      if (y <= 18 && r > 90 && r < 160 && g > 50 && g < 110 && b < 80) {
        out[i] = Math.max(24, r - 28);
        out[i + 1] = Math.max(20, g - 22);
        out[i + 2] = Math.max(32, b - 12);
      }
    }
  }
  return out;
}

function buildCleanAlvaroFromMilena(milenaBuf, w, h) {
  // Use Milena's clean rounded chibi face & guitar pose: dark charcoal jacket + subtle beard/mustache
  const out = new Uint8Array(milenaBuf);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (out[i + 3] === 0) continue;
      const r = out[i], g = out[i + 1], b = out[i + 2];
      // White jacket -> dark charcoal/black indie jacket
      if (y >= 24 && y <= 38 && r > 175 && g > 175 && b > 175) {
        out[i] = y < 30 ? 38 : 30;
        out[i + 1] = y < 30 ? 43 : 34;
        out[i + 2] = y < 30 ? 68 : 54;
      }
      // Subtle neat dark-brown mustache/chin beard ONLY on lower-face skin pixels
      if (y === 22 && x >= 18 && x <= 21 && r > 190 && g > 155 && b > 120) {
        out[i] = 62; out[i + 1] = 39; out[i + 2] = 49;
      }
    }
  }
  return out;
}

function buildOrganicBandGuitarist(milenaBuf, w, h) {
  // Derive organic Astra Centauri guitarist from Milena's clean rounded chibi + guitar
  // Recolor white jacket -> warm burgundy/rust indie overshirt + trim lower side locks slightly
  const out = new Uint8Array(milenaBuf);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (out[i + 3] === 0) continue;
      const r = out[i], g = out[i + 1], b = out[i + 2];
      // White jacket -> burgundy/rust flannel
      if (y >= 24 && y <= 38 && r > 180 && g > 180 && b > 180) {
        out[i] = 162; out[i + 1] = 38; out[i + 2] = 51;
      }
      // Slightly trim outer shoulder hair curls for a distinct guitarist silhouette
      if (y >= 20 && y <= 25 && (x <= 11 || x >= 28) && r < 95 && g < 75 && b < 75) {
        out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; out[i + 3] = 0;
      }
    }
  }
  return out;
}

async function repairBandSprites() {
  console.log('1. Restoring & upgrading Astra Centauri & QEVA? overworld chibis...');
  const bruno = await extractGitAtlasSprite('1ad3b29', 'bruno_idle');
  const isabela = await extractGitAtlasSprite('1ad3b29', 'isabela_astra_idle');
  const caetano = await extractGitAtlasSprite('1ad3b29', 'caetano_astra_idle');
  const milena = await extractGitAtlasSprite('1ad3b29', 'milena_qeva_idle');
  const conrad = await extractGitAtlasSprite('1ad3b29', 'conrad_qeva_idle');
  const vitor = await extractGitAtlasSprite('1ad3b29', 'vitor_qeva_idle');

  const alvaro = { buf: buildCleanAlvaroFromMilena(milena.buf, milena.w, milena.h), w: milena.w, h: milena.h };
  const astraDrummer = { buf: buildOrganicBandDrummer(conrad.buf, conrad.w, conrad.h), w: conrad.w, h: conrad.h };
  const astraGuitarist = { buf: buildOrganicBandGuitarist(milena.buf, milena.w, milena.h), w: milena.w, h: milena.h };

  // Patch overworld_sprites_1.png cells [0]=bruno, [10]=alvaro, [11]=isabela (256x256 each)
  const ow1Path = path.join(GEN_DIR, 'overworld_sprites_1.png');
  const ow1Composites = [];
  for (const [cellIdx, spr] of [[0, bruno], [10, alvaro], [11, isabela]]) {
    const up = scale2xTimes(spr.buf, spr.w, spr.h, 2);
    const cellBuf = fitInSquareCell(up.buf, up.w, up.h, 256, CHROMA);
    const png = await sharp(Buffer.from(cellBuf), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    const col = cellIdx % 4;
    const row = Math.floor(cellIdx / 4);
    ow1Composites.push({ input: png, left: col * 256, top: row * 256 });
  }
  const ow1Updated = await sharp(ow1Path).ensureAlpha().composite(ow1Composites).png().toBuffer();
  fs.writeFileSync(ow1Path, ow1Updated);

  // Upgrade overworld_sprites_3.png to 1024x768 (4x3 of 256x256)
  const ow3Path = path.join(GEN_DIR, 'overworld_sprites_3.png');
  const ow3Meta = await sharp(ow3Path).metadata();
  const ow3CellW = Math.floor(ow3Meta.width / 4);
  const ow3CellH = Math.floor(ow3Meta.height / 3);

  const extractOw3Cell = async (idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const { data } = await sharp(ow3Path)
      .extract({ left: col * ow3CellW, top: row * ow3CellH, width: ow3CellW, height: ow3CellH })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const buf = new Uint8Array(data);
    for (let i = 0; i < buf.length; i += 4) {
      if (buf[i + 1] > 110 && buf[i + 1] > buf[i] * 1.22 && buf[i + 1] > buf[i + 2] * 1.22) {
        buf[i] = 0; buf[i + 1] = 0; buf[i + 2] = 0; buf[i + 3] = 0;
      }
    }
    return { buf, w: ow3CellW, h: ow3CellH };
  };

  const jacobLobo = await extractOw3Cell(6);
  const bicoMetal = await extractOw3Cell(9);

  const ow3Slots = [
    [0, caetano],
    [1, astraDrummer],
    [2, astraGuitarist],
    [3, milena],
    [4, conrad],
    [5, vitor],
    [6, jacobLobo],
    [9, bicoMetal],
  ];

  const ow3Composites = [];
  for (const [idx, spr] of ow3Slots) {
    const up = scale2xTimes(spr.buf, spr.w, spr.h, spr.w <= 64 ? 2 : 1);
    const cellBuf = fitInSquareCell(up.buf, up.w, up.h, 256, CHROMA);
    const png = await sharp(Buffer.from(cellBuf), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    ow3Composites.push({ input: png, left: col * 256, top: row * 256 });
  }

  const ow3New = await sharp({
    create: { width: 1024, height: 768, channels: 4, background: { r: 0, g: 255, b: 0, alpha: 255 } },
  })
    .composite(ow3Composites)
    .png()
    .toBuffer();
  fs.writeFileSync(ow3Path, ow3New);
  console.log('✓ Restored organic chibis in overworld_sprites_1.png and upgraded overworld_sprites_3.png (1024x768)');
}

async function repairPortraits() {
  console.log('2. Polishing Astra Centauri & QEVA? 256x256 portraits...');
  const cleanPortraitCell = (buf, w, h) => {
    const out = new Uint8Array(buf);
    const pad = 4;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (x < pad || y < pad || x >= w - pad || y >= h - pad) {
          const p = (y * w + x) * 4;
          out[p] = OUTLINE[0]; out[p + 1] = OUTLINE[1]; out[p + 2] = OUTLINE[2]; out[p + 3] = 255;
        }
      }
    }
    return out;
  };

  const restoreFromGitPortrait = async (rev, relPath, sheetPath, cellIdx) => {
    const webp = execSync(`git show ${rev}:${relPath}`, { maxBuffer: 10 * 1024 * 1024 });
    const { data, info } = await sharp(webp).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let buf = new Uint8Array(data);
    let w = info.width;
    let h = info.height;
    if (w === 128 && h === 128) {
      const up = scale2xTimes(buf, w, h, 1);
      buf = up.buf; w = up.w; h = up.h;
    } else if (w === 64 && h === 64) {
      const up = scale2xTimes(buf, w, h, 2);
      buf = up.buf; w = up.w; h = up.h;
    }
    buf = cleanPortraitCell(buf, w, h);
    const png = await sharp(Buffer.from(buf), { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
    const col = cellIdx % 4;
    const row = Math.floor(cellIdx / 4);
    const updated = await sharp(sheetPath).ensureAlpha().composite([{ input: png, left: col * 256, top: row * 256 }]).png().toBuffer();
    fs.writeFileSync(sheetPath, updated);
  };

  await restoreFromGitPortrait('ca36bf3', 'public/assets/portraits/bruno_rindo.webp', path.join(GEN_DIR, 'portraits_sheet_1.png'), 7);
  await restoreFromGitPortrait('ca36bf3', 'public/assets/portraits/alvaro_astra.webp', path.join(GEN_DIR, 'portraits_sheet_2.png'), 9);
  await restoreFromGitPortrait('ca36bf3', 'public/assets/portraits/isabela_astra.webp', path.join(GEN_DIR, 'portraits_sheet_2.png'), 10);

  // Smooth blocky 64->256 cells [12..15] in portraits_sheet_3.png using Scale2x x2 from native 64x64 grid
  const s3Path = path.join(GEN_DIR, 'portraits_sheet_3.png');
  const s3Composites = [];
  for (const idx of [12, 13, 14, 15]) {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const { data } = await sharp(s3Path)
      .extract({ left: col * 256, top: row * 256, width: 256, height: 256 })
      .resize(64, 64, { kernel: 'nearest' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const up = scale2xTimes(new Uint8Array(data), 64, 64, 2);
    const cleaned = cleanPortraitCell(up.buf, 256, 256);
    const png = await sharp(Buffer.from(cleaned), { raw: { width: 256, height: 256, channels: 4 } }).png().toBuffer();
    s3Composites.push({ input: png, left: col * 256, top: row * 256 });
  }
  const s3Updated = await sharp(s3Path).ensureAlpha().composite(s3Composites).png().toBuffer();
  fs.writeFileSync(s3Path, s3Updated);
  console.log('✓ Upgraded portraits for Álvaro, Isabela, Bruno (rindo), Caetano & QEVA? trio');
}

function drawSignText(buf, w, h, ox, oy) {
  // Crisp 3x5 pixel bitmap font for "LINHA DO TRATADO" on wooden sign
  const GLYPHS = {
    L: ['1..', '1..', '1..', '1..', '111'],
    I: ['111', '.1.', '.1.', '.1.', '111'],
    N: ['1.1', '111', '111', '1.1', '1.1'],
    H: ['1.1', '1.1', '111', '1.1', '1.1'],
    A: ['.1.', '1.1', '111', '1.1', '1.1'],
    D: ['11.', '1.1', '1.1', '1.1', '11.'],
    O: ['.1.', '1.1', '1.1', '1.1', '.1.'],
    T: ['111', '.1.', '.1.', '.1.', '.1.'],
    R: ['11.', '1.1', '11.', '1.1', '1.1'],
    ' ': ['...', '...', '...', '...', '...'],
  };
  const drawStr = (str, sx, sy, col) => {
    let cx = sx;
    for (const ch of str) {
      const g = GLYPHS[ch] || GLYPHS[' '];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (g[r][c] === '1') {
            for (let dy = 0; dy < 2; dy++) {
              for (let dx = 0; dx < 2; dx++) {
                const px = cx + c * 2 + dx;
                const py = sy + r * 2 + dy;
                if (px >= 0 && px < w && py >= 0 && py < h) {
                  const i = (py * w + px) * 4;
                  buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; buf[i + 3] = 255;
                }
              }
            }
          }
        }
      }
      cx += 8;
    }
  };
  drawStr('LINHA DO', ox + 16, oy + 8, [62, 39, 49]);
  drawStr('TRATADO', ox + 20, oy + 22, [162, 38, 51]);
}

async function wrapPolaroidCell(innerPngBuf, cw, ch) {
  // Exact 624x416 Polaroid cell matching photo_1..7 (18px #181425 outer + 14px #f4f0e8 mat)
  const innerW = cw - 64;
  const innerH = ch - 68;
  const innerResized = await sharp(innerPngBuf)
    .resize(innerW, innerH, { fit: 'cover' })
    .png()
    .toBuffer();

  const borderBuf = new Uint8Array(cw * ch * 4);
  const paintRect = (x0, y0, rw, rh, rgba) => {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        const i = (y * cw + x) * 4;
        borderBuf[i] = rgba[0]; borderBuf[i + 1] = rgba[1]; borderBuf[i + 2] = rgba[2]; borderBuf[i + 3] = rgba[3];
      }
    }
  };
  paintRect(0, 0, cw, ch, [244, 240, 232, 255]);
  paintRect(0, 0, cw, 18, [24, 20, 37, 255]);
  paintRect(0, ch - 18, cw, 18, [24, 20, 37, 255]);
  paintRect(0, 0, 18, ch, [24, 20, 37, 255]);
  paintRect(cw - 18, 0, 18, ch, [24, 20, 37, 255]);

  return await sharp(Buffer.from(borderBuf), { raw: { width: cw, height: ch, channels: 4 } })
    .composite([{ input: innerResized, left: 32, top: 32 }])
    .png()
    .toBuffer();
}

async function repairAlbumPhotos() {
  console.log('3. Rebuilding cohesive full-body photo_3, photo_4, and photo_5 (zero chibi miniatures, zero collage seams)...');
  const keepsakesPath = path.join(GEN_DIR, 'keepsakes_all_grid.png');
  const ksMeta = await sharp(keepsakesPath).metadata();
  const cw = Math.floor(ksMeta.width / 4); // 624
  const ch = Math.floor(ksMeta.height / 4); // 416

  // photo_3 (cell [9]): Newly generated from-scratch full-body La Push group scene
  const p3Master = 'C:/Users/ResTIC55/.gemini/antigravity/brain/640f35b3-9f28-4a93-899a-780855b89220/photo_3_lapush_fullbody_1798555712360.jpg';
  if (!fs.existsSync(p3Master)) {
    throw new Error(`Missing generated full-body photo_3 master: ${p3Master}`);
  }
  const cell9 = await wrapPolaroidCell(fs.readFileSync(p3Master), cw, ch);

  // photo_4 (cell [10]): Genuine single-piece full-body Nano Banana band stage scene (35cbe33)
  const cap4Orig = execSync('git show 35cbe33:public/assets/cutscenes/cap4_palco_bandas.webp', { maxBuffer: 10 * 1024 * 1024 });
  const { data: c4Raw, info: c4Info } = await sharp(cap4Orig).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const c4Up = scale2xTimes(new Uint8Array(c4Raw), c4Info.width, c4Info.height, 1);
  const c4Png = await sharp(Buffer.from(c4Up.buf), { raw: { width: c4Up.w, height: c4Up.h, channels: 4 } }).png().toBuffer();
  const cell10 = await wrapPolaroidCell(c4Png, cw, ch);

  // photo_5 (cell [11]): Genuine single-piece full-body Nano Banana Verona courtyard scene (35cbe33)
  const cap5Orig = execSync('git show 35cbe33:public/assets/cutscenes/cap5_verona_sacada.webp', { maxBuffer: 10 * 1024 * 1024 });
  const { data: c5Raw, info: c5Info } = await sharp(cap5Orig).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const c5Buf = new Uint8Array(c5Raw);
  // Clean small grey plaster smudge at x=236..270, y=198..234 by cloning warm brick pattern directly above (y=162..198)
  for (let y = 198; y < 234; y++) {
    for (let x = 236; x < 270; x++) {
      const i = (y * c5Info.width + x) * 4;
      const r = c5Buf[i], g = c5Buf[i + 1], b = c5Buf[i + 2];
      // Replace cool grey/beige patch pixels while keeping warm falling confetti petals intact
      if (Math.abs(r - b) < 28 && r > 110 && r < 185) {
        const si = ((y - 36) * c5Info.width + x) * 4;
        c5Buf[i] = c5Buf[si]; c5Buf[i + 1] = c5Buf[si + 1]; c5Buf[i + 2] = c5Buf[si + 2];
      }
    }
  }
  const c5Up = scale2xTimes(c5Buf, c5Info.width, c5Info.height, 1);
  const c5Png = await sharp(Buffer.from(c5Up.buf), { raw: { width: c5Up.w, height: c5Up.h, channels: 4 } }).png().toBuffer();
  const cell11 = await wrapPolaroidCell(c5Png, cw, ch);

  const updatedGrid = await sharp(keepsakesPath)
    .ensureAlpha()
    .composite([
      { input: cell9, left: 1 * cw, top: 2 * ch },
      { input: cell10, left: 2 * cw, top: 2 * ch },
      { input: cell11, left: 3 * cw, top: 2 * ch },
    ])
    .png()
    .toBuffer();
  fs.writeFileSync(keepsakesPath, updatedGrid);
  console.log('✓ Rebuilt cohesive full-body photo_3, photo_4, and photo_5 in keepsakes_all_grid.png');
}

async function repairCap3Cutscene() {
  console.log('4. Repairing cap3_lapush_bioluminescencia.png (removing white box + orange sky glitch)...');
  const cap3Orig = execSync('git show 1ad3b29:public/assets/cutscenes/cap3_lapush_bioluminescencia.webp', { maxBuffer: 10 * 1024 * 1024 });
  const { data, info } = await sharp(cap3Orig).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const buf = new Uint8Array(data);
  const W = info.width;
  const H = info.height;

  // 1. Fix orange sky triangle glitch above sea stack (x=105..175, y=172..210)
  for (let y = 172; y <= 210; y++) {
    for (let x = 105; x <= 175; x++) {
      const i = (y * W + x) * 4;
      const r = buf[i], g = buf[i + 1], b = buf[i + 2];
      if (r > g + 20 && r > 130) {
        const sy = 158 + (y % 12);
        const si = (sy * W + x) * 4;
        buf[i] = buf[si]; buf[i + 1] = buf[si + 1]; buf[i + 2] = buf[si + 2];
      }
    }
  }

  // 2. Smoothly resurface the small wooden Treaty Line plank (x=123..146, y=236..249) & wood-burn "LINHA / TRATADO"
  for (let y = 236; y <= 249; y++) {
    for (let x = 123; x <= 146; x++) {
      const i = (y * W + x) * 4;
      const isGrain = y === 242 || (x + y) % 7 === 0;
      const col = isGrain ? [115, 62, 57] : [184, 111, 80];
      buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; buf[i + 3] = 255;
    }
  }
  const TINY = {
    L: ['1.', '1.', '1.', '11'],
    I: ['1', '1', '1', '1'],
    N: ['1.1', '111', '111', '1.1'],
    H: ['1.1', '111', '1.1', '1.1'],
    A: ['.1.', '1.1', '111', '1.1'],
    T: ['111', '.1.', '.1.', '.1.'],
    R: ['11.', '1.1', '11.', '1.1'],
    D: ['11.', '1.1', '1.1', '11.'],
    O: ['11', '11', '11', '11'],
  };
  const burnWord = (word, sx, sy) => {
    let cx = sx;
    for (const ch of word) {
      const g = TINY[ch] || [];
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[r].length; c++) {
          if (g[r][c] === '1') {
            const px = cx + c;
            const py = sy + r;
            if (px >= 0 && px < W && py >= 0 && py < H) {
              const i = (py * W + px) * 4;
              buf[i] = 38; buf[i + 1] = 24; buf[i + 2] = 37; buf[i + 3] = 255;
            }
          }
        }
      }
      cx += (g[0]?.length || 2) + 1;
    }
  };
  burnWord('LINHA', 127, 237);
  burnWord('TRATADO', 124, 243);

  const outPng = await sharp(Buffer.from(buf), { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  fs.writeFileSync(path.join(GEN_DIR, 'cap3_lapush_bioluminescencia.png'), outPng);
  console.log('✓ Repaired cap3_lapush_bioluminescencia.png');
}

async function main() {
  await repairBandSprites();
  await repairPortraits();
  await repairAlbumPhotos();
  await repairCap3Cutscene();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
