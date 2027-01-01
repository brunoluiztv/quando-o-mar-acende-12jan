import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ENDESGA32_HEX = [
  '#be4a2f', '#d77643', '#ead4aa', '#e4a672', '#b86f50', '#733e39', '#3e2731', '#a22633',
  '#e43b44', '#f77622', '#feae34', '#fee761', '#63c74d', '#3e8948', '#265c42', '#193c3e',
  '#124e89', '#0099db', '#2ce8f5', '#ffffff', '#c0cbdc', '#8b9bb4', '#5a6988', '#3a4466',
  '#262b44', '#181425', '#ff0044', '#68386c', '#b55088', '#f6757a', '#e8b796', '#c28569',
];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const ENDESGA32_RGB = ENDESGA32_HEX.map(hexToRgb);

export function nearestEndesga32(r, g, b) {
  let best = ENDESGA32_RGB[0];
  let bestD = Infinity;
  for (let i = 0; i < ENDESGA32_RGB.length; i++) {
    const c = ENDESGA32_RGB[i];
    const dr = r - c[0];
    const dg = g - c[1];
    const db = b - c[2];
    const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

export function snapBufferToEndesga32(buf) {
  for (let i = 0; i < buf.length; i += 4) {
    if (buf[i + 3] < 128) {
      buf[i] = 0;
      buf[i + 1] = 0;
      buf[i + 2] = 0;
      buf[i + 3] = 0;
      continue;
    }
    const [r, g, b] = nearestEndesga32(buf[i], buf[i + 1], buf[i + 2]);
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = 255;
  }
  return buf;
}

function removeIsolatedSpecklesAndFillPinholes(buf, w, h) {
  const snap = new Uint8Array(buf);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      let nCount = 0;
      let nr = 0;
      let ng = 0;
      let nb = 0;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const np = (ny * w + nx) * 4;
        if (snap[np + 3] > 0) {
          nCount++;
          nr = snap[np];
          ng = snap[np + 1];
          nb = snap[np + 2];
        }
      }
      if (snap[p + 3] > 0 && nCount === 0) {
        buf[p] = 0;
        buf[p + 1] = 0;
        buf[p + 2] = 0;
        buf[p + 3] = 0;
      } else if (snap[p + 3] === 0 && nCount === 4) {
        buf[p] = nr;
        buf[p + 1] = ng;
        buf[p + 2] = nb;
        buf[p + 3] = 255;
      }
    }
  }
}

function hash2(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

/**
 * Extract organic vertex-anchored 4-corner Wang overlays (NW=8, NE=4, SW=2, SE=1).
 * Guarantees:
 * - Exact 3px seam continuity at tile boundaries (0, 15) so adjacent tiles never step-jump.
 * - Curved convex corners (r <= 3.6) and smooth concave inner L-bends (r <= 6.2).
 * - Transparent walkable center core on all masks 1..15.
 * - Pixel grain/texture sampled from the PixelLab Wang tileset sheet + Endesga-32 ramps.
 */
export async function loadWangAutotileOverlays(tilesetDir = 'assets-raw/pixellab/tilesets') {
  const groupSpecs = {
    edge_shore_foam: {
      file: 'shore_foam',
      outer: ['#0099db', '#124e89'],
      mid: ['#ffffff', '#2ce8f5'],
      lip: ['#c0cbdc', '#ffffff'],
      accent: '#ffffff',
    },
    edge_shore_bio: {
      file: 'shore_foam',
      outer: ['#124e89', '#0099db'],
      mid: ['#2ce8f5', '#0099db'],
      lip: ['#ffffff', '#2ce8f5'],
      accent: '#ffffff',
    },
    edge_grass_to_sand: {
      file: 'grass_to_sand',
      outer: ['#265c42', '#3e8948'],
      mid: ['#3e8948', '#63c74d'],
      lip: ['#193c3e', '#265c42'],
      accent: '#63c74d',
    },
    edge_meadow_to_stone: {
      file: 'meadow_to_stone',
      outer: ['#265c42', '#3e8948'],
      mid: ['#3e8948', '#63c74d'],
      lip: ['#193c3e', '#265c42'],
      accent: '#fee761',
    },
    edge_path_border: {
      file: 'path_border',
      outer: ['#733e39', '#b86f50'],
      mid: ['#b86f50', '#e4a672'],
      lip: ['#3e2731', '#733e39'],
      accent: '#e4a672',
    },
    edge_brook_bank: {
      file: 'brook_bank',
      outer: ['#0099db', '#2ce8f5'],
      mid: ['#c0cbdc', '#8b9bb4'],
      lip: ['#5a6988', '#3a4466'],
      accent: '#ffffff',
    },
  };

  const result = {};
  const wave = (t, salt) => {
    if (t <= 1 || t >= 14) return 0;
    return Math.round(Math.sin(t * 0.72 + salt) * 1.15);
  };

  for (const [groupName, spec] of Object.entries(groupSpecs)) {
    const pngPath = path.join(tilesetDir, `${spec.file}.png`);
    let sheetData = null;
    let sheetW = 64;
    let sheetH = 64;
    if (fs.existsSync(pngPath)) {
      const { data, info } = await sharp(pngPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      sheetData = data;
      sheetW = info.width;
      sheetH = info.height;
    }

    const overlays = new Array(16);
    overlays[0] = new Uint8Array(16 * 16 * 4);

    const outerRgb = spec.outer.map(hexToRgb);
    const midRgb = spec.mid.map(hexToRgb);
    const lipRgb = spec.lip.map(hexToRgb);
    const accentRgb = hexToRgb(spec.accent);

    for (let mask = 1; mask < 16; mask++) {
      const bNW = (mask & 8) !== 0;
      const bNE = (mask & 4) !== 0;
      const bSW = (mask & 2) !== 0;
      const bSE = (mask & 1) !== 0;

      const out = new Uint8Array(16 * 16 * 4);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          let t = -1;
          const consider = (cand) => {
            if (cand >= 0 && cand <= 1) {
              if (t < 0 || cand < t) t = cand;
            }
          };

          // 1. Active full edges (exact 3px at x=0,15 / y=0,15 for seamless tiling)
          if (bNW && bNE) {
            const d = 3 + wave(x, 1.1);
            if (y < d) consider(y / Math.max(1, d - 0.3));
          }
          if (bSW && bSE) {
            const d = 3 + wave(x, 3.4);
            if (15 - y < d) consider((15 - y) / Math.max(1, d - 0.3));
          }
          if (bNW && bSW) {
            const d = 3 + wave(y, 2.2);
            if (x < d) consider(x / Math.max(1, d - 0.3));
          }
          if (bNE && bSE) {
            const d = 3 + wave(y, 4.7);
            if (15 - x < d) consider((15 - x) / Math.max(1, d - 0.3));
          }

          // 2. Convex single corners & smooth concave inner fillets
          const corners = [
            [bNW, 0, 0, bNE && bSW],
            [bNE, 15, 0, bNW && bSE],
            [bSW, 0, 15, bNW && bSE],
            [bSE, 15, 15, bNE && bSW],
          ];
          for (const [active, cx, cy, isConcave] of corners) {
            if (!active) continue;
            const r = Math.hypot(x - cx, y - cy);
            const rad = isConcave ? 6.1 : 3.55;
            if (r <= rad) {
              consider(r / rad);
            }
          }

          if (t < 0) continue;

          // Modulate band using PixelLab sheet luminance grain when available
          let grain = hash2(x, y, mask) % 100;
          if (sheetData) {
            const sx = (x + (mask & 3) * 16) % sheetW;
            const sy = (y + ((mask >> 2) & 3) * 16) % sheetH;
            const sp = (sy * sheetW + sx) * 4;
            const lum = (sheetData[sp] * 0.3 + sheetData[sp + 1] * 0.59 + sheetData[sp + 2] * 0.11) / 255;
            grain = Math.floor(lum * 70 + (grain % 30));
          }

          let rgb;
          if (t < 0.36) {
            rgb = outerRgb[grain % outerRgb.length];
          } else if (t < 0.74) {
            rgb = grain > 82 ? accentRgb : midRgb[grain % midRgb.length];
          } else {
            rgb = lipRgb[grain % lipRgb.length];
          }

          const p = (y * 16 + x) * 4;
          out[p] = rgb[0];
          out[p + 1] = rgb[1];
          out[p + 2] = rgb[2];
          out[p + 3] = 255;
        }
      }

      removeIsolatedSpecklesAndFillPinholes(out, 16, 16);
      snapBufferToEndesga32(out);
      overlays[mask] = out;
    }

    result[groupName] = overlays;
  }

  return result;
}

function px2x(buf, w, h, x, y, hex, ox = 0, oy = 0) {
  const xi = Math.round(x + ox);
  const yi = Math.round(y + oy);
  if (xi < 0 || yi < 0 || xi >= w || yi >= h) return;
  const [r, g, b] = hexToRgb(hex);
  const i = (yi * w + xi) * 4;
  buf[i] = r;
  buf[i + 1] = g;
  buf[i + 2] = b;
  buf[i + 3] = 255;
}

function drawVelvetPetals2x(buf, W, H, ox, oy) {
  const petals = [
    [6, 18, '#e43b44', '#f6757a', '#a22633'],
    [18, 9, '#f6757a', '#ffffff', '#e43b44'],
    [19, 21, '#e43b44', '#f6757a', '#a22633'],
  ];
  for (const [px, py, mid, hi, dark] of petals) {
    // Organic curved 6x4 rose petal with #181425 contour
    for (const [dx, dy] of [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [0, 2], [4, 2], [1, 3], [2, 3], [3, 3]]) {
      px2x(buf, W, H, px + dx, py + dy, '#181425', ox, oy);
    }
    px2x(buf, W, H, px + 1, py + 1, hi, ox, oy);
    px2x(buf, W, H, px + 2, py + 1, mid, ox, oy);
    px2x(buf, W, H, px + 3, py + 1, mid, ox, oy);
    px2x(buf, W, H, px + 1, py + 2, mid, ox, oy);
    px2x(buf, W, H, px + 2, py + 2, dark, ox, oy);
    px2x(buf, W, H, px + 3, py + 2, dark, ox, oy);
  }
  // Tiny golden confetti glints
  px2x(buf, W, H, 13, 14, '#fee761', ox, oy);
  px2x(buf, W, H, 14, 14, '#feae34', ox, oy);
  px2x(buf, W, H, 11, 25, '#fee761', ox, oy);
}

function blitCell(dst, dw, dh, src, sw, sh, ox, oy) {
  for (let y = 0; y < sh; y++) {
    const ty = oy + y;
    if (ty < 0 || ty >= dh) continue;
    for (let x = 0; x < sw; x++) {
      const tx = ox + x;
      if (tx < 0 || tx >= dw) continue;
      const si = (y * sw + x) * 4;
      if (src[si + 3] < 128) continue;
      const di = (ty * dw + tx) * 4;
      dst[di] = src[si];
      dst[di + 1] = src[si + 1];
      dst[di + 2] = src[si + 2];
      dst[di + 3] = 255;
    }
  }
}

function fitInCell(src, sw, sh, cellW, cellH, innerW, innerH, resampleNearestCenter) {
  const scaled = (sw === innerW && sh === innerH) || typeof resampleNearestCenter !== 'function'
    ? src
    : resampleNearestCenter(src, sw, sh, innerW, innerH, { fit: 'contain' });
  const out = new Uint8Array(cellW * cellH * 4);
  const ox = Math.floor((cellW - innerW) / 2);
  const oy = Math.floor((cellH - innerH) / 2);
  blitCell(out, cellW, cellH, scaled, innerW, innerH, ox, oy);
  snapBufferToEndesga32(out);
  removeIsolatedSpecklesAndFillPinholes(out, cellW, cellH);
  return out;
}

function flipHoriz(src, w, h) {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + (w - 1 - x)) * 4;
      const di = (y * w + x) * 4;
      out[di] = src[si];
      out[di + 1] = src[si + 1];
      out[di + 2] = src[si + 2];
      out[di + 3] = src[si + 3];
    }
  }
  return out;
}

function remapColors(src, mapHexPairs) {
  const out = new Uint8Array(src);
  const lut = new Map();
  for (const [fromHex, toHex] of mapHexPairs) {
    const [fr, fg, fb] = hexToRgb(fromHex);
    lut.set((fr << 16) | (fg << 8) | fb, hexToRgb(toHex));
  }
  for (let i = 0; i < out.length; i += 4) {
    if (out[i + 3] === 0) continue;
    const k = (out[i] << 16) | (out[i + 1] << 8) | out[i + 2];
    const hit = lut.get(k);
    if (hit) {
      out[i] = hit[0];
      out[i + 1] = hit[1];
      out[i + 2] = hit[2];
    }
  }
  return out;
}

export async function loadPropsSheet2x({
  propsDir = 'assets-raw/pixellab/props',
  atlasPropsDir = 'assets-raw/pixellab/atlas-props',
  resampleNearestCenter,
} = {}) {
  const W = 256;
  const H = 128;
  const buf = new Uint8Array(W * H * 4);

  const loadPng = async (filePath, tw, th, innerW = tw, innerH = th) => {
    if (!fs.existsSync(filePath)) return null;
    const { data, info } = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const raw = new Uint8Array(data);
    return fitInCell(raw, info.width, info.height, tw, th, innerW, innerH, resampleNearestCenter);
  };

  // Row 0 & Row 1 micro-props (fitted nicely to 22-24px inside 32x32 cells)
  const shellA = await loadPng(path.join(propsDir, 'shell_a.png'), 32, 32, 20, 20);
  if (shellA) {
    blitCell(buf, W, H, shellA, 32, 32, 0, 0);
    const shellB = flipHoriz(
      remapColors(shellA, [
        ['#b55088', '#b86f50'],
        ['#f6757a', '#e4a672'],
        ['#e43b44', '#733e39'],
        ['#ead4aa', '#fee761'],
      ]),
      32,
      32,
    );
    blitCell(buf, W, H, shellB, 32, 32, 32, 0);
  }

  const ipomoeaA = await loadPng(path.join(propsDir, 'ipomoea_a.png'), 32, 32, 24, 24);
  if (ipomoeaA) {
    blitCell(buf, W, H, ipomoeaA, 32, 32, 64, 0);
    const ipomoeaB = flipHoriz(
      remapColors(ipomoeaA, [
        ['#b55088', '#f6757a'],
        ['#a22633', '#b55088'],
        ['#f6757a', '#fee761'],
      ]),
      32,
      32,
    );
    blitCell(buf, W, H, ipomoeaB, 32, 32, 96, 0);
  }

  const wildflowerA = await loadPng(path.join(propsDir, 'wildflower_a.png'), 32, 32, 24, 24);
  if (wildflowerA) {
    blitCell(buf, W, H, wildflowerA, 32, 32, 0, 32);
    const wildflowerB = flipHoriz(
      remapColors(wildflowerA, [
        ['#ffffff', '#2ce8f5'],
        ['#fee761', '#feae34'],
        ['#e4a672', '#2ce8f5'],
      ]),
      32,
      32,
    );
    blitCell(buf, W, H, wildflowerB, 32, 32, 32, 32);

    const meadowClover = remapColors(wildflowerA, [
      ['#ffffff', '#63c74d'],
      ['#733e39', '#265c42'],
      ['#b86f50', '#3e8948'],
      ['#e4a672', '#fee761'],
    ]);
    blitCell(buf, W, H, meadowClover, 32, 32, 96, 32);
  }

  const runePebble = await loadPng(path.join(propsDir, 'rune_pebble.png'), 32, 32, 22, 22);
  if (runePebble) {
    // Tint center glow to #2ce8f5
    const runeTinted = remapColors(runePebble, [['#ffffff', '#2ce8f5']]);
    blitCell(buf, W, H, runeTinted, 32, 32, 64, 32);
  }

  const stageCable = await loadPng(path.join(propsDir, 'stage_cable.png'), 32, 32, 24, 24);
  if (stageCable) {
    const cableClean = remapColors(stageCable, [
      ['#63c74d', '#feae34'],
      ['#3e8948', '#f77622'],
    ]);
    blitCell(buf, W, H, cableClean, 32, 32, 128, 32);
  }

  drawVelvetPetals2x(buf, W, H, 160, 32);

  // Larger 32x32 & 32x64 PixelLab props
  const placements = [
    [path.join(propsDir, 'driftwood.png'), 32, 32, 28, 28, 128, 0],
    [path.join(atlasPropsDir, 'firework_crate.png'), 32, 32, 32, 32, 160, 0],
    [path.join(propsDir, 'hobbit_fence.png'), 32, 32, 32, 32, 192, 0],
    [path.join(propsDir, 'pier_bollard.png'), 32, 32, 30, 30, 224, 0],
    [path.join(propsDir, 'lantern_post_a.png'), 32, 64, 32, 64, 0, 64],
    [path.join(propsDir, 'stone_rune.png'), 32, 64, 32, 64, 64, 64],
    [path.join(propsDir, 'verona_urn.png'), 32, 64, 32, 64, 96, 64],
    [path.join(propsDir, 'coastal_palm_tuft.png'), 32, 64, 32, 64, 128, 64],
    [path.join(propsDir, 'mallorn_sapling.png'), 32, 64, 32, 64, 160, 64],
  ];

  let lanternA = null;
  for (const [fp, tw, th, iw, ih, ox, oy] of placements) {
    const cell = await loadPng(fp, tw, th, iw, ih);
    if (!cell) continue;
    if (ox === 0 && oy === 64) lanternA = cell;
    blitCell(buf, W, H, cell, tw, th, ox, oy);
  }

  // Derive lantern_post_b (cyan bioluminescent lantern) at (32, 64) from lantern_post_a
  if (lanternA) {
    const lanternB = new Uint8Array(lanternA);
    const whiteRgb = hexToRgb('#ffffff');
    const cyanRgb = hexToRgb('#2ce8f5');
    const seaRgb = hexToRgb('#0099db');
    const warmHexes = new Set(['#fee761', '#feae34', '#f77622', '#e4a672', '#d77643', '#be4a2f']);
    const warmSet = new Set([...warmHexes].map((h) => {
      const [r, g, b] = hexToRgb(h);
      return (r << 16) | (g << 8) | b;
    }));

    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const i = (y * 32 + x) * 4;
        if (lanternB[i + 3] === 0) continue;
        const k = (lanternB[i] << 16) | (lanternB[i + 1] << 8) | lanternB[i + 2];
        if (!warmSet.has(k)) continue;
        const luma = lanternB[i] * 0.299 + lanternB[i + 1] * 0.587 + lanternB[i + 2] * 0.114;
        const col = luma >= 210 ? whiteRgb : luma >= 150 ? cyanRgb : seaRgb;
        lanternB[i] = col[0];
        lanternB[i + 1] = col[1];
        lanternB[i + 2] = col[2];
      }
    }
    blitCell(buf, W, H, lanternB, 32, 64, 32, 64);
  }

  snapBufferToEndesga32(buf);
  return { buf, width: W, height: H, scale: 2 };
}

// ---------------------------------------------------------------------------
// Phase 2: seamless PixelLab floor overrides for tiles 1, 5, 9, 15, 16
// ---------------------------------------------------------------------------

async function extractWangTile(jsonPath, pngPath, wangName) {
  if (!fs.existsSync(jsonPath) || !fs.existsSync(pngPath)) return null;
  const meta = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const tiles = meta.tileset_data?.tiles || meta.tiles || [];
  const t = tiles.find((x) => x.name === wangName);
  if (!t?.bounding_box) return null;
  const { x, y, width, height } = t.bounding_box;
  const { data } = await sharp(pngPath)
    .extract({ left: x, top: y, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = new Uint8Array(16 * 16 * 4);
  for (let yy = 0; yy < 16; yy++) {
    for (let xx = 0; xx < 16; xx++) {
      const si = ((yy % height) * width + (xx % width)) * 4;
      const di = (yy * 16 + xx) * 4;
      out[di] = data[si];
      out[di + 1] = data[si + 1];
      out[di + 2] = data[si + 2];
      out[di + 3] = 255;
    }
  }
  snapBufferToEndesga32(out);
  return out;
}

function setHex16(buf, x, y, hex) {
  const [r, g, b] = hexToRgb(hex);
  const i = (y * 16 + x) * 4;
  buf[i] = r;
  buf[i + 1] = g;
  buf[i + 2] = b;
  buf[i + 3] = 255;
}

/** 4 variants sharing an identical outer 3px ring (zero seams), with tiny inner details. */
function makeVariants(base, details) {
  const out = [];
  for (let v = 0; v < 4; v++) {
    const b = new Uint8Array(base);
    for (const [x, y, hex] of details[v] || []) setHex16(b, x, y, hex);
    out.push(b);
  }
  return out;
}

function remapHexColors(buf, map) {
  for (let i = 0; i < buf.length; i += 4) {
    const hex = '#' + [buf[i], buf[i + 1], buf[i + 2]].map((c) => c.toString(16).padStart(2, '0')).join('');
    const to = map[hex];
    if (to) {
      const [r, g, b] = hexToRgb(to);
      buf[i] = r;
      buf[i + 1] = g;
      buf[i + 2] = b;
    }
  }
}

export async function loadSeamlessFloorOverrides({
  tilesetDir = 'assets-raw/pixellab/tilesets',
  propsDir = 'assets-raw/pixellab/props',
  resampleNearestCenter,
} = {}) {
  const res = {};
  const j = (n) => path.join(tilesetDir, n);

  const restinga = await extractWangTile(j('grass_to_sand.json'), j('grass_to_sand.png'), 'wang_15');
  if (restinga) {
    res['1'] = makeVariants(restinga, [
      [],
      [[6, 6, '#b55088'], [7, 6, '#f6757a']],
      [[10, 9, '#63c74d']],
      [[8, 5, '#fee761'], [9, 5, '#ffffff']],
    ]);
  }

  const elven = await extractWangTile(j('meadow_to_stone.json'), j('meadow_to_stone.png'), 'wang_0');
  if (elven) {
    res['15'] = makeVariants(elven, [
      [],
      [[7, 8, '#265c42']],
      [[5, 6, '#c0cbdc']],
      [[9, 10, '#3e8948'], [10, 10, '#265c42']],
    ]);
  }

  const verona = await extractWangTile(j('verona_spruce.json'), j('verona_spruce.png'), 'wang_0');
  if (verona) {
    // Tame loud highlights into muted plum/slate courtyard stone
    remapHexColors(verona, {
      '#ffffff': '#8b9bb4',
      '#c0cbdc': '#5a6988',
      '#f6757a': '#b55088',
      '#e43b44': '#68386c',
      '#ff0044': '#68386c',
    });
    res['9'] = makeVariants(verona, [
      [[7, 7, '#feae34'], [8, 8, '#feae34']],
      [],
      [[8, 7, '#feae34']],
      [],
    ]);
  }

  const spruceGrain = await extractWangTile(j('verona_spruce.json'), j('verona_spruce.png'), 'wang_15');
  {
    // Organic tiered Sitka spruce over pine-floor base
    const base = new Uint8Array(16 * 16 * 4);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) setHex16(base, x, y, (x * 7 + y * 3) % 11 === 0 ? '#265c42' : '#193c3e');
    const tiers = [
      [1, 3, 2], // [yTop, halfWidthTop, height]
      [4, 4, 3],
      [7, 6, 3],
      [10, 7, 3],
    ];
    const grainAt = (x, y) => {
      if (!spruceGrain) return null;
      const i = (y * 16 + x) * 4;
      return [spruceGrain[i], spruceGrain[i + 1], spruceGrain[i + 2]];
    };
    setHex16(base, 7, 0, '#63c74d');
    setHex16(base, 8, 0, '#3e8948');
    for (const [ty, hw, h] of tiers) {
      for (let dy = 0; dy < h; dy++) {
        const w = Math.max(1, Math.round(hw * ((dy + 1) / h)));
        for (let x = 8 - w; x < 8 + w; x++) {
          const y = ty + dy;
          if (x < 0 || x > 15) continue;
          const edge = x === 8 - w || x === 8 + w - 1;
          let hex = edge ? '#193c3e' : x < 8 ? '#3e8948' : '#265c42';
          if (dy === 0 && !edge && x < 8) hex = '#63c74d';
          setHex16(base, x, y, hex);
          const g = grainAt(x, y);
          if (g && !edge && (x + y) % 3 === 0) {
            const i = (y * 16 + x) * 4;
            base[i] = g[0];
            base[i + 1] = g[1];
            base[i + 2] = g[2];
          }
        }
      }
    }
    for (let y = 13; y < 16; y++) {
      setHex16(base, 7, y, '#733e39');
      setHex16(base, 8, y, '#3e2731');
    }
    snapBufferToEndesga32(base);
    res['5'] = makeVariants(base, [
      [],
      [[4, 9, '#c0cbdc']],
      [[11, 12, '#5a6988']],
      [[5, 6, '#63c74d']],
    ]);
  }

  const mallornPath = path.join(propsDir, 'mallorn_canopy.png');
  if (fs.existsSync(mallornPath) && typeof resampleNearestCenter === 'function') {
    const { data, info } = await sharp(mallornPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let minX = info.width, minY = info.height, maxX = -1, maxY = -1;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * 4 + 3] >= 128) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX >= minX) {
      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      const crop = new Uint8Array(cw * ch * 4);
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const si = ((minY + y) * info.width + (minX + x)) * 4;
          const di = (y * cw + x) * 4;
          crop[di] = data[si];
          crop[di + 1] = data[si + 1];
          crop[di + 2] = data[si + 2];
          crop[di + 3] = data[si + 3] >= 128 ? 255 : 0;
        }
      }
      const small = resampleNearestCenter(crop, cw, ch, 16, 16, { fit: 'contain' });
      const base = new Uint8Array(16 * 16 * 4);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) setHex16(base, x, y, (x * 5 + y * 3) % 7 === 0 ? '#3e8948' : '#265c42');
      setHex16(base, 2, 14, '#fee761');
      setHex16(base, 13, 15, '#feae34');
      setHex16(base, 12, 13, '#fee761');
      for (let i = 0; i < 16 * 16; i++) {
        if (small[i * 4 + 3] >= 128) {
          base[i * 4] = small[i * 4];
          base[i * 4 + 1] = small[i * 4 + 1];
          base[i * 4 + 2] = small[i * 4 + 2];
          base[i * 4 + 3] = 255;
        }
      }
      snapBufferToEndesga32(base);
      res['16'] = makeVariants(base, [[], [], [], []]);
    }
  }

  return res;
}
