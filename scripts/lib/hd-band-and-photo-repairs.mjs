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

async function repairPhoto3() {
  console.log('3. Rebuilding photo_3 (La Push campfire + LINHA DO TRATADO + full cast)...');
  const keepsakesPath = path.join(GEN_DIR, 'keepsakes_all_grid.png');
  const ow1Path = path.join(GEN_DIR, 'overworld_sprites_1.png');
  const bossPath = path.join(GEN_DIR, 'bosses_and_title_grid.png');

  // Base La Push campfire beach directly from git 35cbe33 (idempotent, never re-reads already-edited cell)
  const ksMeta = await sharp(keepsakesPath).metadata();
  const cw = Math.floor(ksMeta.width / 4); // 624
  const ch = Math.floor(ksMeta.height / 4); // 416
  const origP3 = execSync('git show 35cbe33:public/assets/keepsakes/photo_3.webp', { maxBuffer: 10 * 1024 * 1024 });
  const { data: cellRaw } = await sharp(origP3)
    .resize(cw, ch, { kernel: 'nearest' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const buf = new Uint8Array(cellRaw);

  // Erase the entire old post & driftwood trunk on left (y=175..392, x=68..215) using clean wave/sand pixels from x=240..330
  for (let y = 175; y <= 392; y++) {
    for (let x = 68; x <= 215; x++) {
      const srcX = 240 + ((x - 68) % 90);
      const si = (y * cw + srcX) * 4;
      const di = (y * cw + x) * 4;
      buf[di] = buf[si]; buf[di + 1] = buf[si + 1]; buf[di + 2] = buf[si + 2]; buf[di + 3] = 255;
    }
  }

  // Paint a clean, sturdy wooden Treaty Line sign post at (x=118..218, y=198..340)
  const fillRect = (x0, y0, rw, rh, rgb) => {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        if (x < 0 || x >= cw || y < 0 || y >= ch) continue;
        const i = (y * cw + x) * 4;
        buf[i] = rgb[0]; buf[i + 1] = rgb[1]; buf[i + 2] = rgb[2]; buf[i + 3] = 255;
      }
    }
  };
  // Wooden posts
  fillRect(136, 238, 10, 106, [24, 20, 37]);
  fillRect(138, 240, 6, 102, [115, 62, 57]);
  fillRect(190, 238, 10, 106, [24, 20, 37]);
  fillRect(192, 240, 6, 102, [115, 62, 57]);
  // Sign board
  fillRect(116, 198, 104, 46, [24, 20, 37]);
  fillRect(119, 201, 98, 40, [234, 212, 170]);
  fillRect(121, 203, 94, 36, [255, 255, 255]);
  drawSignText(buf, cw, ch, 121, 203);

  // Helper to extract crisp 256x256 character from overworld_sprites_1.png and remove chroma green
  const extractChar = async (cellIdx, targetH) => {
    const col = cellIdx % 4;
    const row = Math.floor(cellIdx / 4);
    const { data, info } = await sharp(ow1Path)
      .extract({ left: col * 256 + 8, top: row * 256 + 8, width: 240, height: 240 })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const c = new Uint8Array(data);
    for (let i = 0; i < c.length; i += 4) {
      if (c[i + 1] > 105 && c[i + 1] > c[i] * 1.2 && c[i + 1] > c[i + 2] * 1.2) {
        c[i] = 0; c[i + 1] = 0; c[i + 2] = 0; c[i + 3] = 0;
      }
    }
    return await sharp(Buffer.from(c), { raw: { width: info.width, height: info.height, channels: 4 } })
      .resize({ height: targetH, kernel: 'nearest' })
      .png()
      .toBuffer();
  };

  // Extract Soren from bosses_and_title_grid cell [8]
  const bossMeta = await sharp(bossPath).metadata();
  const bcw = Math.floor(bossMeta.width / 3);
  const bch = Math.floor(bossMeta.height / 3);
  const { data: sRaw, info: sInfo } = await sharp(bossPath)
    .extract({ left: 2 * bcw + 10, top: 2 * bch + 10, width: bcw - 20, height: bch - 20 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const sBuf = new Uint8Array(sRaw);
  for (let i = 0; i < sBuf.length; i += 4) {
    if ((sBuf[i] - 24) ** 2 + (sBuf[i + 1] - 20) ** 2 + (sBuf[i + 2] - 37) ** 2 < 480) {
      sBuf[i] = 0; sBuf[i + 1] = 0; sBuf[i + 2] = 0; sBuf[i + 3] = 0;
    }
  }
  const sorenPng = await sharp(Buffer.from(sBuf), { raw: { width: sInfo.width, height: sInfo.height, channels: 4 } })
    .resize({ height: 82, kernel: 'nearest' })
    .png()
    .toBuffer();

  // Overworld sprites 1 slots: 1=bella, 2=edward, 3=jacob, 4=alice, 5=charlie
  const edwardPng = await extractChar(2, 128);
  const alicePng = await extractChar(4, 122);
  const charliePng = await extractChar(5, 130);
  const bellaPng = await extractChar(1, 126);
  const jacobPng = await extractChar(3, 132);

  // Soft ground contact shadows on the beach sand
  const shadowEllipse = (cx, cy, rx, ry) => {
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        if (x < 24 || x >= cw - 24 || y < 24 || y >= ch - 36) continue;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
          const i = (y * cw + x) * 4;
          buf[i] = Math.round(buf[i] * 0.58);
          buf[i + 1] = Math.round(buf[i + 1] * 0.58);
          buf[i + 2] = Math.round(buf[i + 2] * 0.62);
        }
      }
    }
  };
  for (const [sx, sy] of [[72, 342], [116, 345], [272, 345], [322, 340], [520, 346]]) {
    shadowEllipse(sx, sy, 22, 7);
  }

  const baseImg = await sharp(Buffer.from(buf), { raw: { width: cw, height: ch, channels: 4 } })
    .composite([
      // Treaty Line side (left): Edward & Alice standing behind/beside LINHA DO TRATADO
      { input: edwardPng, left: 18, top: 222 },
      { input: alicePng, left: 66, top: 230 },
      // Campfire beach side (right): Charlie, Bella, Jacob & Soren perched near the fire
      { input: charliePng, left: 222, top: 220 },
      { input: bellaPng, left: 274, top: 226 },
      { input: sorenPng, left: 344, top: 264 },
      { input: jacobPng, left: 472, top: 220 },
    ])
    .png()
    .toBuffer();

  // Re-composite clean Polaroid white border on top so characters never overlap the Polaroid mat
  const borderBuf = new Uint8Array(cw * ch * 4);
  const paintBorder = (x0, y0, rw, rh, rgba) => {
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        const i = (y * cw + x) * 4;
        borderBuf[i] = rgba[0]; borderBuf[i + 1] = rgba[1]; borderBuf[i + 2] = rgba[2]; borderBuf[i + 3] = rgba[3];
      }
    }
  };
  paintBorder(0, 0, cw, 18, [24, 20, 37, 255]);
  paintBorder(0, ch - 18, cw, 18, [24, 20, 37, 255]);
  paintBorder(0, 0, 18, ch, [24, 20, 37, 255]);
  paintBorder(cw - 18, 0, 18, ch, [24, 20, 37, 255]);
  paintBorder(18, 18, cw - 36, 14, [244, 240, 232, 255]);
  paintBorder(18, ch - 36, cw - 36, 18, [244, 240, 232, 255]);
  paintBorder(18, 18, 14, ch - 36, [244, 240, 232, 255]);
  paintBorder(cw - 32, 18, 14, ch - 36, [244, 240, 232, 255]);

  const finalCell = await sharp(baseImg)
    .composite([{ input: await sharp(Buffer.from(borderBuf), { raw: { width: cw, height: ch, channels: 4 } }).png().toBuffer() }])
    .png()
    .toBuffer();

  const updatedGrid = await sharp(keepsakesPath)
    .ensureAlpha()
    .composite([{ input: finalCell, left: 1 * cw, top: 2 * ch }])
    .png()
    .toBuffer();
  fs.writeFileSync(keepsakesPath, updatedGrid);
  console.log('✓ Rebuilt photo_3 in keepsakes_all_grid.png with full La Push cast & clean LINHA DO TRATADO sign');
}

async function main() {
  await repairBandSprites();
  await repairPortraits();
  await repairPhoto3();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
