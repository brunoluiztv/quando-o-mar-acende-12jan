import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const GEN_DIR = 'assets-raw/generated';

function removeExteriorBgFloodFill(data, w, h, isBgFn, suppressGreenSpill = false) {
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isBgFn(data[p], data[p + 1], data[p + 2])) {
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
    data[p] = 0;
    data[p + 1] = 0;
    data[p + 2] = 0;
    data[p + 3] = 0;

    if (x > 0) tryPush(x - 1, y);
    if (x + 1 < w) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y + 1 < h) tryPush(x, y + 1);
  }

  // Also clean any isolated bright chroma-green trapped inside enclosed loops (e.g. drum stands)
  if (suppressGreenSpill) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (g > 135 && g > r * 1.55 && g > b * 1.55) {
        data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 0;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        // Check if adjacent to transparent background
        const nearBg =
          (x > 0 && data[(idx - 1) * 4 + 3] === 0) ||
          (x + 1 < w && data[(idx + 1) * 4 + 3] === 0) ||
          (y > 0 && data[(idx - w) * 4 + 3] === 0) ||
          (y + 1 < h && data[(idx + w) * 4 + 3] === 0);
        if (nearBg) {
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          if (g > Math.max(r, b)) {
            data[p + 1] = Math.max(r, b);
          }
        }
      }
    }
  }
}

async function toIndexedWebp(inputSharp, outPath, { binaryAlpha = false, floodBg = null } = {}) {
  let pipeline = inputSharp.ensureAlpha();
  if (floodBg || binaryAlpha) {
    const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
    if (floodBg) {
      removeExteriorBgFloodFill(data, info.width, info.height, floodBg.fn, floodBg.greenSpill);
    }
    if (binaryAlpha) {
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) {
          data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 0;
        } else {
          data[i + 3] = 255;
        }
      }
    }
    pipeline = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  }

  const pngBuf = await pipeline.png({ palette: true, colours: 256, dither: 0.25, compressionLevel: 9 }).toBuffer();
  let finalSharp = sharp(pngBuf).ensureAlpha();
  if (binaryAlpha) {
    const { data, info } = await finalSharp.raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) {
        data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 0;
      } else {
        data[i + 3] = 255;
      }
    }
    finalSharp = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await finalSharp.webp({ lossless: true, effort: 6 }).toFile(outPath);
}

async function sliceGrid(srcFile, cols, rows, names, outDir, targetW, targetH, opts = {}) {
  const srcPath = path.join(GEN_DIR, srcFile);
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);
  const trimX = Math.floor(cellW * 0.04);
  const trimY = Math.floor(cellH * 0.04);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const name = names[idx];
      if (!name) continue;
      const region = sharp(srcPath)
        .extract({
          left: c * cellW + trimX,
          top: r * cellH + trimY,
          width: cellW - trimX * 2,
          height: cellH - trimY * 2,
        })
        .resize(targetW, targetH, { fit: 'cover', kernel: 'lanczos3' });
      await toIndexedWebp(region, path.join(outDir, `${name}.webp`), opts);
    }
  }
}

async function extractChibiCell(srcPath, cols, rows, col, row, targetW, targetH) {
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);
  const trimX = Math.floor(cellW * 0.03);
  const trimY = Math.floor(cellH * 0.03);

  const { data, info } = await sharp(srcPath)
    .extract({
      left: col * cellW + trimX,
      top: row * cellH + trimY,
      width: cellW - trimX * 2,
      height: cellH - trimY * 2,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Remove exterior lime-green chroma background via flood-fill
  removeExteriorBgFloodFill(
    data,
    info.width,
    info.height,
    (r, g, b) => g > 95 && g > r * 1.22 && g > b * 1.22,
    true,
  );

  // Find tight opaque bounding box
  let minX = info.width, minY = info.height, maxX = -1, maxY = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return new Uint8Array(targetW * targetH * 4);
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const cropped = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize(targetW - 2, targetH - 2, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: 'lanczos3',
    })
    .extend({
      top: 1,
      bottom: 1,
      left: 1,
      right: 1,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .raw()
    .toBuffer();

  for (let i = 0; i < cropped.length; i += 4) {
    if (cropped[i + 3] < 128) {
      cropped[i] = 0; cropped[i + 1] = 0; cropped[i + 2] = 0; cropped[i + 3] = 0;
    } else {
      cropped[i + 3] = 255;
    }
  }
  return cropped;
}

function flipHorizontal(buf, w, h) {
  const out = new Uint8Array(buf.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + (w - 1 - x)) * 4;
      const di = (y * w + x) * 4;
      out[di] = buf[si];
      out[di + 1] = buf[si + 1];
      out[di + 2] = buf[si + 2];
      out[di + 3] = buf[si + 3];
    }
  }
  return out;
}

function blitAnimatedFrame(atlasBuf, atlasW, ox, oy, srcBuf, sw, sh, frame, walking = false) {
  const splitY = Math.floor(sh * 0.62);
  // Squash down +1px on odd frames so upper body overlaps waist cleanly with zero 1px gap
  const upperDy = frame % 2 === 1 ? 1 : 0;
  const upperDx = walking && frame === 1 ? -1 : walking && frame === 3 ? 1 : 0;

  // Draw lower body first
  for (let y = splitY; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const si = (y * sw + x) * 4;
      if (srcBuf[si + 3] === 0) continue;
      let dy = y;
      if (walking && frame === 1 && x < sw / 2) dy -= 1;
      else if (walking && frame === 3 && x >= sw / 2) dy -= 1;
      const tx = ox + x;
      const ty = oy + dy;
      if (tx < 0 || ty < 0 || tx >= atlasW) continue;
      const di = (ty * atlasW + tx) * 4;
      atlasBuf[di] = srcBuf[si];
      atlasBuf[di + 1] = srcBuf[si + 1];
      atlasBuf[di + 2] = srcBuf[si + 2];
      atlasBuf[di + 3] = 255;
    }
  }
  // Draw upper body on top
  for (let y = 0; y < splitY; y++) {
    for (let x = 0; x < sw; x++) {
      const si = (y * sw + x) * 4;
      if (srcBuf[si + 3] === 0) continue;
      const tx = ox + x + upperDx;
      const ty = oy + y + upperDy;
      if (tx < 0 || ty < 0 || tx >= atlasW) continue;
      const di = (ty * atlasW + tx) * 4;
      atlasBuf[di] = srcBuf[si];
      atlasBuf[di + 1] = srcBuf[si + 1];
      atlasBuf[di + 2] = srcBuf[si + 2];
      atlasBuf[di + 3] = 255;
    }
  }
}

// Detailed 32x32 pixel-art props (multi-tone shading, no flat blocks)
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
class PropPainter {
  constructor(w, h) {
    this.w = w; this.h = h; this.buf = new Uint8Array(w * h * 4);
  }
  px(x, y, hex) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const [r, g, b] = hexToRgb(hex);
    const i = (yi * this.w + xi) * 4;
    this.buf[i] = r; this.buf[i + 1] = g; this.buf[i + 2] = b; this.buf[i + 3] = 255;
  }
  rect(x, y, w, h, hex) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) this.px(x + dx, y + dy, hex);
  }
  shaded(x, y, w, h, ol, sh, mid, hi) {
    this.rect(x - 1, y - 1, w + 2, h + 2, ol);
    this.rect(x, y, w, h, sh);
    if (w > 2 && h > 2) { this.rect(x, y, w - 1, h - 1, mid); this.rect(x, y, Math.max(1, w - 2), 2, hi); }
  }
}

function drawPropRow(atlasBuf, atlasW, oy, kind) {
  const ol = '#181425';
  for (let f = 0; f < 4; f++) {
    const pp = new PropPainter(32, 32);
    const cx = 16, cy = 16;
    if (kind === 'save_point') {
      const c1 = f % 2 === 0 ? '#fee761' : '#feae34';
      pp.rect(cx - 1, cy - 9, 2, 18, c1);
      pp.rect(cx - 9, cy - 1, 18, 2, c1);
      pp.shaded(cx - 4, cy - 4, 8, 8, ol, '#f77622', c1, '#ffffff');
    } else if (kind === 'gift') {
      const cols = [['#e43b44', '#a22633'], ['#0099db', '#124e89'], ['#63c74d', '#265c42'], ['#b55088', '#68386c']][f];
      pp.shaded(cx - 7, cy - 4, 14, 12, ol, cols[1], cols[0], '#ffffff');
      pp.rect(cx - 1, cy - 4, 2, 12, '#fee761');
      pp.rect(cx - 7, cy + 1, 14, 2, '#fee761');
      pp.shaded(cx - 4, cy - 7, 8, 3, ol, '#feae34', '#fee761', '#ffffff');
    } else if (kind === 'fogueira') {
      pp.shaded(cx - 8, cy + 4, 16, 4, ol, '#3e2731', '#733e39', '#b86f50');
      pp.shaded(cx - 5, cy - 3 + (f % 2), 10, 8, '#a22633', '#f77622', '#feae34', '#fee761');
      pp.rect(cx - 2, cy - 6 - (f % 2), 4, 4, '#fee761');
    } else if (kind === 'garrafa_klein') {
      pp.shaded(cx - 6, cy + 4, 12, 5, ol, '#3a4466', '#5a6988', '#8b9bb4');
      pp.shaded(cx - 4, cy - 7, 8, 11, ol, '#124e89', '#0099db', f % 2 === 0 ? '#2ce8f5' : '#ffffff');
    } else if (kind === 'bancada_bio') {
      pp.shaded(cx - 11, cy - 1, 22, 11, ol, '#3a4466', '#8b9bb4', '#c0cbdc');
      pp.shaded(cx - 8, cy - 6, 5, 5, ol, '#124e89', '#0099db', f % 2 === 0 ? '#2ce8f5' : '#ffffff');
      pp.shaded(cx + 2, cy - 6, 5, 5, ol, '#f77622', '#feae34', '#fee761');
    } else if (kind === 'bolo_12jan') {
      pp.shaded(cx - 10, cy - 1, 20, 10, ol, '#c28569', '#ead4aa', '#ffffff');
      pp.rect(cx - 10, cy - 1, 20, 3, '#f6757a');
      for (const dx of [-5, 0, 5]) {
        pp.rect(cx + dx, cy - 6, 2, 5, '#2ce8f5');
        pp.px(cx + dx, cy - 7 - (f % 2), '#fee761');
      }
    } else {
      pp.shaded(cx - 9, cy - 6, 18, 14, ol, '#3e2731', '#733e39', '#b86f50');
      pp.rect(cx - 6, cy - 3, 12, 6, f % 2 === 0 ? '#feae34' : '#2ce8f5');
    }
    const ox = f * 32;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const si = (y * 32 + x) * 4;
        if (pp.buf[si + 3] === 0) continue;
        const di = ((oy + y) * atlasW + (ox + x)) * 4;
        atlasBuf[di] = pp.buf[si];
        atlasBuf[di + 1] = pp.buf[si + 1];
        atlasBuf[di + 2] = pp.buf[si + 2];
        atlasBuf[di + 3] = 255;
      }
    }
  }
}

async function buildCharactersAtlas() {
  const s1 = path.join(GEN_DIR, 'overworld_sprites_1.jpg');
  const s2 = path.join(GEN_DIR, 'overworld_sprites_2.jpg');

  const nathDown = await extractChibiCell(s1, 4, 4, 0, 0, 40, 52);
  const nathWalkDown = await extractChibiCell(s1, 4, 4, 1, 0, 40, 52);
  const nathUp = await extractChibiCell(s1, 4, 4, 2, 0, 40, 52);
  const nathRight = await extractChibiCell(s1, 4, 4, 3, 0, 40, 52);
  const nathLeft = flipHorizontal(nathRight, 40, 52);

  const sorenPerched = await extractChibiCell(s2, 4, 4, 2, 1, 36, 36);
  const sorenFlying = await extractChibiCell(s2, 4, 4, 3, 1, 36, 36);

  const humanEntries = [
    ['bruno_idle', s1, 0, 1],
    ['bella_idle', s1, 1, 1],
    ['edward_idle', s1, 2, 1],
    ['jacob_idle', s1, 3, 1],
    ['alice_idle', s1, 0, 2],
    ['charlie_idle', s1, 1, 2],
    ['emily_kokal_idle', s1, 2, 2],
    ['jenny_lee_idle', s1, 3, 2],
    ['theresa_wayman_idle', s1, 0, 3],
    ['stella_mozgawa_idle', s1, 1, 3],
    ['alvaro_astra_idle', s1, 2, 3],
    ['isabela_astra_idle', s1, 3, 3],
    ['julieta_idle', s2, 0, 0],
    ['romeu_idle', s2, 1, 0],
    ['mercuccio_idle', s2, 2, 0],
    ['futuro_biotech_idle', s2, 3, 0],
    ['futuro_show_idle', s2, 0, 1],
    ['futuro_farol_idle', s2, 1, 1],
  ];

  const creatureEntries = [
    ['ezylryb_idle', s2, 0, 2],
    ['gylfie_idle', s2, 1, 2],
    ['twilight_coruja_idle', s2, 2, 2],
    ['molly_idle', s2, 3, 2],
    ['rowlet_idle', s2, 0, 3],
    ['pikachu_idle', s2, 1, 3],
    ['eevee_idle', s2, 2, 3],
    ['lagartixa_idle', s2, 3, 3],
  ];

  const propKinds = ['save_point', 'gift', 'fogueira', 'garrafa_klein', 'bancada_bio', 'bolo_12jan', 'prop_generic'];

  // Compute sheet height
  const atlasW = 160; // 4 * 40px
  const rows = [];
  let totalH = 0;

  const pushRow = (key, w, h) => {
    rows.push({ key, y: totalH, w, h });
    totalH += h;
  };

  pushRow('nathalia_idle_down', 40, 52);
  pushRow('nathalia_walk_down', 40, 52);
  pushRow('nathalia_walk_up', 40, 52);
  pushRow('nathalia_walk_right', 40, 52);
  pushRow('nathalia_walk_left', 40, 52);
  for (const [k] of humanEntries) pushRow(k, 40, 52);
  pushRow('soren_idle', 36, 36);
  for (const [k] of creatureEntries) pushRow(k, 36, 36);
  for (const pk of propKinds) pushRow(`${pk}_idle`, 32, 32);

  const atlasBuf = new Uint8Array(atlasW * totalH * 4);
  const frames = {};
  let rIdx = 0;

  const fillFrames = (key, srcA, srcB, w, h, walking = false) => {
    const row = rows[rIdx++];
    frames[key] = [];
    for (let f = 0; f < 4; f++) {
      const fx = f * w;
      const src = f % 2 === 1 && srcB ? srcB : srcA;
      blitAnimatedFrame(atlasBuf, atlasW, fx, row.y, src, w, h, f, walking);
      frames[key].push({ x: fx, y: row.y, w, h });
    }
  };

  fillFrames('nathalia_idle_down', nathDown, null, 40, 52, false);
  fillFrames('nathalia_walk_down', nathDown, nathWalkDown, 40, 52, true);
  fillFrames('nathalia_walk_up', nathUp, null, 40, 52, true);
  fillFrames('nathalia_walk_right', nathRight, null, 40, 52, true);
  fillFrames('nathalia_walk_left', nathLeft, null, 40, 52, true);

  for (const [k, sheet, c, r] of humanEntries) {
    const cell = await extractChibiCell(sheet, 4, 4, c, r, 40, 52);
    fillFrames(k, cell, null, 40, 52, false);
  }

  fillFrames('soren_idle', sorenPerched, sorenFlying, 36, 36, false);

  for (const [k, sheet, c, r] of creatureEntries) {
    const cell = await extractChibiCell(sheet, 4, 4, c, r, 36, 36);
    fillFrames(k, cell, null, 36, 36, false);
  }

  for (const pk of propKinds) {
    const row = rows[rIdx++];
    frames[row.key] = [];
    drawPropRow(atlasBuf, atlasW, row.y, pk);
    for (let f = 0; f < 4; f++) {
      frames[row.key].push({ x: f * 32, y: row.y, w: 32, h: 32 });
    }
  }

  const rawSharp = sharp(Buffer.from(atlasBuf), { raw: { width: atlasW, height: totalH, channels: 4 } });
  await toIndexedWebp(rawSharp, 'public/assets/sprites/characters_atlas.webp', { binaryAlpha: true });
  fs.mkdirSync('src/generated', { recursive: true });
  fs.writeFileSync('src/generated/characters_atlas.json', JSON.stringify({ width: atlasW, height: totalH, frames }, null, 2));
  console.log(`✓ Built Nano Banana animated characters_atlas.webp (${atlasW}x${totalH}, ${rows.length} rows)`);
}

async function main() {
  // 1. Cutscenes (480x320)
  for (const [src, name] of [
    ['cap1_praia_restinga.jpg', 'cap1_praia_restinga'],
    ['cap2_penhasco_gahoole.jpg', 'cap2_penhasco_gahoole'],
    ['cap3_lapush_bioluminescencia.jpg', 'cap3_lapush_bioluminescencia'],
    ['cap4_palco_bandas.jpg', 'cap4_palco_bandas'],
    ['cap5_verona_sacada.jpg', 'cap5_verona_sacada'],
    ['cap6_pier_12jan.jpg', 'cap6_pier_12jan'],
  ]) {
    const img = sharp(path.join(GEN_DIR, src)).resize(480, 320, { fit: 'cover', kernel: 'lanczos3' });
    await toIndexedWebp(img, `public/assets/cutscenes/${name}.webp`);
  }

  // 2. Keepsake Gifts & Album Photos (320x200)
  await sliceGrid('keepsakes_gifts_grid.jpg', 3, 2, ['gift_1', 'gift_2', 'gift_3', 'gift_4', 'gift_5', 'gift_6'], 'public/assets/keepsakes', 320, 200);
  await sliceGrid('keepsakes_photos_grid.jpg', 3, 2, ['photo_1', 'photo_2', 'photo_3', 'photo_4', 'photo_5', 'photo_6'], 'public/assets/keepsakes', 320, 200);

  // 3. 36 Portraits (128x128)
  await sliceGrid(
    'portraits_sheet_1.jpg', 4, 4,
    ['nathalia_ironica', 'nathalia_derretida', 'nathalia_cientista', 'nathalia_emocionada', 'bruno_sorrindo', 'bruno_emocionado', 'bruno_susto_pulo', 'bruno_rindo', 'bruno_desconfiado', 'molly_curiosa', 'molly_ronronando', 'soren_solene', 'soren_feliz', 'soren_sem_elmo', 'ezylryb_sabio', 'gylfie_estrelas'],
    'public/assets/portraits', 128, 128,
  );
  await sliceGrid(
    'portraits_sheet_2.jpg', 4, 4,
    ['twilight_bardo', 'rowlet_fofo', 'pikachu_faisca', 'eevee_fofo', 'bella_ironica', 'edward_treaty', 'jacob_fogueira', 'alice_visao', 'charlie_pai', 'alvaro_astra', 'isabela_astra', 'warpaint_emily', 'warpaint_jennylee', 'warpaint_theresa', 'warpaint_stella', 'julieta_afiada'],
    'public/assets/portraits', 128, 128,
  );
  await sliceGrid(
    'portraits_sheet_3.jpg', 2, 2,
    ['romeu_teatral', 'mercuccio_sagaz', 'lagartixa_diretora', 'futuro_amigo'],
    'public/assets/portraits', 128, 128,
  );

  // 4. Battle Bosses (128x128 with exterior flood-fill so dark fur has zero holes)
  await sliceGrid(
    'bosses_grid.jpg', 2, 2,
    ['boss_twilight_owl', 'boss_quorum_tide', 'boss_verona_tragedy', 'boss_molly_gifts'],
    'public/assets/sprites', 128, 128,
    {
      binaryAlpha: true,
      floodBg: {
        fn: (r, g, b) => (r - 24) ** 2 + (g - 20) ** 2 + (b - 37) ** 2 < 420,
        greenSpill: false,
      },
    },
  );

  // 5. Animated Nano Banana Chibi Overworld Atlas
  await buildCharactersAtlas();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
