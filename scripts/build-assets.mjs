import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { scale2xBuf } from './lib/soren-sprites.mjs';

const GEN_DIR = 'assets-raw/generated';
const MANIFEST_PATH = 'assets-raw/nano-banana-manifest.json';
const PALETTE_PATH = 'assets-raw/palettes/endesga-32.json';
const STRICT_MODE = process.argv.includes('--strict');

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function loadEndesga32() {
  const raw = JSON.parse(fs.readFileSync(PALETTE_PATH, 'utf8'));
  return raw.colors.map(hexToRgb);
}

export const ENDESGA32_RGB = loadEndesga32();
const OUTLINE_RGB = [24, 20, 37]; // #181425

export function isChromaGreen(r, g, b) {
  return g > 95 && g > r * 1.22 && g > b * 1.22;
}

export function isDarkNavyBg(r, g, b) {
  return (r - 24) ** 2 + (g - 20) ** 2 + (b - 37) ** 2 < 480;
}

export function removeExteriorBgFloodFill(data, w, h, isBgFn, suppressGreenSpill = false) {
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (data[p + 3] === 0 || isBgFn(data[p], data[p + 1], data[p + 2])) {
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
        const nearBg =
          (x > 0 && data[(idx - 1) * 4 + 3] === 0) ||
          (x + 1 < w && data[(idx + 1) * 4 + 3] === 0) ||
          (y > 0 && data[(idx - w) * 4 + 3] === 0) ||
          (y + 1 < h && data[(idx + w) * 4 + 3] === 0);
        if (nearBg) {
          const r = data[p], g = data[p + 1], b = data[p + 2];
          if (g > Math.max(r, b)) {
            if (r + g + b < 220) {
              data[p] = OUTLINE_RGB[0];
              data[p + 1] = OUTLINE_RGB[1];
              data[p + 2] = OUTLINE_RGB[2];
            } else {
              data[p + 1] = Math.max(r, b);
            }
          }
        }
      }
    }
  }
}

export function cleanExteriorOutline(data, w, h, { restoreOutline = false } = {}) {
  // Remove isolated 1px stray opaque speckles (0 opaque 4-neighbors)
  const copy = new Uint8Array(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (copy[p + 3] === 0) continue;
      let neighbors = 0;
      if (x > 0 && copy[(idx - 1) * 4 + 3] > 0) neighbors++;
      if (x + 1 < w && copy[(idx + 1) * 4 + 3] > 0) neighbors++;
      if (y > 0 && copy[(idx - w) * 4 + 3] > 0) neighbors++;
      if (y + 1 < h && copy[(idx + w) * 4 + 3] > 0) neighbors++;
      if (neighbors === 0) {
        data[p] = 0; data[p + 1] = 0; data[p + 2] = 0; data[p + 3] = 0;
      }
    }
  }

  if (restoreOutline) {
    const snap = new Uint8Array(data);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (snap[p + 3] > 0) continue;
        const check = (nx, ny) => {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) return false;
          const np = (ny * w + nx) * 4;
          if (snap[np + 3] === 0) return false;
          const lum = snap[np] * 0.299 + snap[np + 1] * 0.587 + snap[np + 2] * 0.114;
          return lum > 48;
        };
        if (check(x - 1, y) || check(x + 1, y) || check(x, y - 1) || check(x, y + 1)) {
          data[p] = OUTLINE_RGB[0];
          data[p + 1] = OUTLINE_RGB[1];
          data[p + 2] = OUTLINE_RGB[2];
          data[p + 3] = 255;
        }
      }
    }
  }
}

export function isDarkCrystalHalo(r, g, b) {
  return isDarkNavyBg(r, g, b) || (r < 90 && g < 76 && b < 68 && Math.abs(r - b) <= 30);
}

export function removeEnclosedDarkBgHoles(
  data,
  w,
  h,
  { maxOutlineThick = 2, minArea = 10, isDarkFn = isDarkNavyBg, requireExteriorTouch = false } = {},
) {
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const rad = maxOutlineThick > 0 ? Math.max(1, Math.floor(maxOutlineThick / 2)) : 0;

  for (let sy = 0; sy < h; sy++) {
    for (let sx = 0; sx < w; sx++) {
      const start = sy * w + sx;
      if (visited[start]) continue;
      const sp = start * 4;
      if (data[sp + 3] === 0 || !isDarkFn(data[sp], data[sp + 1], data[sp + 2])) continue;

      let head = 0;
      let tail = 0;
      visited[start] = 1;
      queue[tail++] = start;
      let touchesExterior = false;

      while (head < tail) {
        const idx = queue[head++];
        const cx = idx % w;
        const cy = (idx - cx) / w;
        const neighbors = [
          [cx - 1, cy],
          [cx + 1, cy],
          [cx, cy - 1],
          [cx, cy + 1],
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) {
            touchesExterior = true;
            continue;
          }
          const ni = ny * w + nx;
          const np = ni * 4;
          if (data[np + 3] === 0) {
            touchesExterior = true;
            continue;
          }
          if (!visited[ni] && isDarkFn(data[np], data[np + 1], data[np + 2])) {
            visited[ni] = 1;
            queue[tail++] = ni;
          }
        }
      }

      if (tail < minArea) continue;
      if (requireExteriorTouch && !touchesExterior) continue;

      let hasInteriorCore = rad === 0;
      if (!hasInteriorCore) {
        for (let k = 0; k < tail && !hasInteriorCore; k++) {
          const idx = queue[k];
          const cx = idx % w;
          const cy = (idx - cx) / w;
          let allDarkOrEmpty = true;
          for (let dy = -rad; dy <= rad && allDarkOrEmpty; dy++) {
            for (let dx = -rad; dx <= rad; dx++) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
              const np = (ny * w + nx) * 4;
              if (data[np + 3] > 0 && !isDarkFn(data[np], data[np + 1], data[np + 2])) {
                allDarkOrEmpty = false;
                break;
              }
            }
          }
          if (allDarkOrEmpty) hasInteriorCore = true;
        }
      }

      if (!hasInteriorCore) continue;

      for (let k = 0; k < tail; k++) {
        const p = queue[k] * 4;
        data[p] = 0;
        data[p + 1] = 0;
        data[p + 2] = 0;
        data[p + 3] = 0;
      }
    }
  }
}

export function resampleNearestCenter(srcData, srcW, srcH, dstW, dstH, { fit = 'cover', alphaThreshold = 128 } = {}) {
  const out = new Uint8Array(dstW * dstH * 4);
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) return out;

  if (fit === 'contain') {
    const scale = Math.min(dstW / srcW, dstH / srcH);
    const rw = Math.max(1, Math.round(srcW * scale));
    const rh = Math.max(1, Math.round(srcH * scale));
    const ox = Math.floor((dstW - rw) / 2);
    const oy = Math.floor((dstH - rh) / 2);

    for (let dy = 0; dy < rh; dy++) {
      const sy = Math.min(srcH - 1, Math.max(0, Math.floor(((dy + 0.5) / rh) * srcH)));
      const ty = oy + dy;
      if (ty < 0 || ty >= dstH) continue;
      for (let dx = 0; dx < rw; dx++) {
        const sx = Math.min(srcW - 1, Math.max(0, Math.floor(((dx + 0.5) / rw) * srcW)));
        const tx = ox + dx;
        if (tx < 0 || tx >= dstW) continue;
        const si = (sy * srcW + sx) * 4;
        const di = (ty * dstW + tx) * 4;
        const a = srcData[si + 3];
        if (a < alphaThreshold) continue;
        out[di] = srcData[si];
        out[di + 1] = srcData[si + 1];
        out[di + 2] = srcData[si + 2];
        out[di + 3] = 255;
      }
    }
    return out;
  }

  // 'cover': centered aspect-preserving crop + exact pixel-center nearest sampling
  const scale = Math.max(dstW / srcW, dstH / srcH);
  const cropW = dstW / scale;
  const cropH = dstH / scale;
  const offX = (srcW - cropW) / 2;
  const offY = (srcH - cropH) / 2;

  for (let dy = 0; dy < dstH; dy++) {
    const sy = Math.min(srcH - 1, Math.max(0, Math.floor(offY + ((dy + 0.5) / dstH) * cropH)));
    for (let dx = 0; dx < dstW; dx++) {
      const sx = Math.min(srcW - 1, Math.max(0, Math.floor(offX + ((dx + 0.5) / dstW) * cropW)));
      const si = (sy * srcW + sx) * 4;
      const di = (dy * dstW + dx) * 4;
      const a = srcData[si + 3];
      if (a < alphaThreshold) continue;
      out[di] = srcData[si];
      out[di + 1] = srcData[si + 1];
      out[di + 2] = srcData[si + 2];
      out[di + 3] = 255;
    }
  }
  return out;
}

export function anchorToEndesga32(data, w, h, { strength = 0.32, snapDist = 26 } = {}) {
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Unify dark outline pixels directly to #181425
    if (r < 38 && g < 34 && b < 54) {
      data[i] = OUTLINE_RGB[0];
      data[i + 1] = OUTLINE_RGB[1];
      data[i + 2] = OUTLINE_RGB[2];
      continue;
    }

    let best = ENDESGA32_RGB[0];
    let bestWeighted = Infinity;
    let bestEuclidSq = Infinity;

    for (let j = 0; j < ENDESGA32_RGB.length; j++) {
      const c = ENDESGA32_RGB[j];
      const dr = r - c[0];
      const dg = g - c[1];
      const db = b - c[2];
      const wDist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
      if (wDist < bestWeighted) {
        bestWeighted = wDist;
        bestEuclidSq = dr * dr + dg * dg + db * db;
        best = c;
      }
    }

    if (bestEuclidSq <= snapDist * snapDist) {
      data[i] = best[0];
      data[i + 1] = best[1];
      data[i + 2] = best[2];
    } else if (strength > 0) {
      data[i] = Math.round(r + (best[0] - r) * strength);
      data[i + 1] = Math.round(g + (best[1] - g) * strength);
      data[i + 2] = Math.round(b + (best[2] - b) * strength);
    }
  }
}

function detectCornerBgMode(data, w, h) {
  const samplePts = [
    [1, 1],
    [w - 2, 1],
    [1, h - 2],
    [w - 2, h - 2],
  ];
  let greenVotes = 0;
  let navyVotes = 0;
  for (const [x, y] of samplePts) {
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const p = (y * w + x) * 4;
    if (data[p + 3] === 0) continue;
    const r = data[p], g = data[p + 1], b = data[p + 2];
    if (isChromaGreen(r, g, b)) greenVotes++;
    else if (isDarkNavyBg(r, g, b)) navyVotes++;
  }
  if (greenVotes >= 2) return 'green';
  if (navyVotes >= 2) return 'navy';
  return 'none';
}

export async function toFullColorLosslessWebp(
  rawData,
  w,
  h,
  outPath,
  {
    binaryAlpha = false,
    floodBg = null,
    outlineCleanup = false,
    restoreOutline = false,
    enclosedHoleCleanup = false,
    exteriorHaloCleanup = false,
  } = {},
) {
  const data = Buffer.isBuffer(rawData) ? new Uint8Array(rawData) : new Uint8Array(rawData);

  if (floodBg) {
    let mode = floodBg.mode || 'custom';
    if (mode === 'auto') {
      mode = detectCornerBgMode(data, w, h);
    }
    if (mode === 'green') {
      removeExteriorBgFloodFill(data, w, h, isChromaGreen, true);
    } else if (mode === 'navy') {
      removeExteriorBgFloodFill(data, w, h, isDarkNavyBg, false);
    } else if (typeof floodBg.fn === 'function') {
      removeExteriorBgFloodFill(data, w, h, floodBg.fn, Boolean(floodBg.greenSpill));
    }
  }

  if (exteriorHaloCleanup) {
    removeEnclosedDarkBgHoles(
      data,
      w,
      h,
      typeof exteriorHaloCleanup === 'object'
        ? { isDarkFn: isDarkCrystalHalo, requireExteriorTouch: true, ...exteriorHaloCleanup }
        : { minArea: 150, maxOutlineThick: 2, isDarkFn: isDarkCrystalHalo, requireExteriorTouch: true },
    );
  }

  if (enclosedHoleCleanup) {
    removeEnclosedDarkBgHoles(
      data,
      w,
      h,
      typeof enclosedHoleCleanup === 'object' ? enclosedHoleCleanup : {},
    );
  }

  if (outlineCleanup || restoreOutline) {
    cleanExteriorOutline(data, w, h, { restoreOutline });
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

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const webpBuf = await sharp(Buffer.from(data), { raw: { width: w, height: h, channels: 4 } })
    .webp({ lossless: true, effort: 6 })
    .toBuffer();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.writeFileSync(outPath, webpBuf);
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 80 * (attempt + 1)));
    }
  }
}

async function sliceGridFullColor(srcPath, cols, rows, names, outDir, targetW, targetH, opts = {}) {
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const entry = names[idx];
      if (!entry) continue;

      const name = typeof entry === 'string' ? entry : entry.name;
      const w = typeof entry === 'object' && entry.w ? entry.w : targetW;
      const h = typeof entry === 'object' && entry.h ? entry.h : targetH;
      const cellOutDir = typeof entry === 'object' && entry.outDir ? entry.outDir : outDir;
      const cellOpts = typeof entry === 'object' ? { ...opts, ...entry } : opts;

      // Exact 1:1 native portrait cell (256x256): clean 4px outer grid border to solid #181425
      if (w === cellW && h === cellH && cellOpts.portraitBorderClean) {
        const { data, info } = await sharp(srcPath)
          .extract({ left: c * cellW, top: r * cellH, width: cellW, height: cellH })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        let buf = new Uint8Array(data);
        const pad = 6;
        for (let y = 0; y < info.height; y++) {
          for (let x = 0; x < info.width; x++) {
            if (x < pad || y < pad || x >= info.width - pad || y >= info.height - pad) {
              const p = (y * info.width + x) * 4;
              buf[p] = OUTLINE_RGB[0];
              buf[p + 1] = OUTLINE_RGB[1];
              buf[p + 2] = OUTLINE_RGB[2];
              buf[p + 3] = 255;
            }
          }
        }
        if (cellOpts.pixelize2x) {
          buf = await pixelizeCell2x(buf, w, h, { ...cellOpts.pixelize2x, isPortrait: true });
        }
        await toFullColorLosslessWebp(buf, w, h, path.join(cellOutDir, `${name}.webp`), cellOpts);
        continue;
      }

      // Native center crop (e.g. 600x400 inside 624x416 cell) with zero resampling distortion
      if (w <= cellW && h <= cellH && !cellOpts.floodBeforeResample && cellOpts.nativeCrop) {
        const offX = Math.floor((cellW - w) / 2);
        const offY = Math.floor((cellH - h) / 2);
        const { data } = await sharp(srcPath)
          .extract({ left: c * cellW + offX, top: r * cellH + offY, width: w, height: h })
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        const harmonized = cellOpts.pixelize2x
          ? await pixelizeCell2x(data, w, h, cellOpts.pixelize2x)
          : data;
        await toFullColorLosslessWebp(harmonized, w, h, path.join(cellOutDir, `${name}.webp`), cellOpts);
        continue;
      }

      // Fallback for motif ornaments (card_crest / card_filigree) requiring flood-fill + contain fit
      const trimPct = cellOpts.trimPct ?? 0.04;
      const trimX = Math.floor(cellW * trimPct);
      const trimY = Math.floor(cellH * trimPct);
      const { data, info } = await sharp(srcPath)
        .extract({
          left: c * cellW + trimX,
          top: r * cellH + trimY,
          width: cellW - trimX * 2,
          height: cellH - trimY * 2,
        })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      if (cellOpts.floodBeforeResample && cellOpts.floodBg) {
        const mode = cellOpts.floodBg.mode === 'auto'
          ? detectCornerBgMode(data, info.width, info.height)
          : cellOpts.floodBg.mode;
        if (mode === 'green') removeExteriorBgFloodFill(data, info.width, info.height, isChromaGreen, true);
        else if (mode === 'navy') removeExteriorBgFloodFill(data, info.width, info.height, isDarkNavyBg, false);
        else if (typeof cellOpts.floodBg.fn === 'function') {
          removeExteriorBgFloodFill(data, info.width, info.height, cellOpts.floodBg.fn, Boolean(cellOpts.floodBg.greenSpill));
        }
      }

      const snapped = resampleNearestCenter(data, info.width, info.height, w, h, { fit: cellOpts.fit || 'cover' });
      const finalOpts = cellOpts.floodBeforeResample ? { ...cellOpts, floodBg: null } : cellOpts;
      if (cellOpts.indexed) {
        await toIndexedWebp(snapped, w, h, path.join(cellOutDir, `${name}.webp`), finalOpts);
      } else {
        await toFullColorLosslessWebp(snapped, w, h, path.join(cellOutDir, `${name}.webp`), finalOpts);
      }
    }
  }
}

export async function toIndexedWebp(
  rawData,
  w,
  h,
  outPath,
  {
    binaryAlpha = false,
    floodBg = null,
    outlineCleanup = false,
    restoreOutline = false,
    enclosedHoleCleanup = false,
    exteriorHaloCleanup = false,
    anchorStrength = 0.32,
  } = {},
) {
  const data = Buffer.isBuffer(rawData) ? new Uint8Array(rawData) : new Uint8Array(rawData);

  if (floodBg) {
    let mode = floodBg.mode || 'custom';
    if (mode === 'auto') {
      mode = detectCornerBgMode(data, w, h);
    }
    if (mode === 'green') {
      removeExteriorBgFloodFill(data, w, h, isChromaGreen, true);
    } else if (mode === 'navy') {
      removeExteriorBgFloodFill(data, w, h, isDarkNavyBg, false);
    } else if (typeof floodBg.fn === 'function') {
      removeExteriorBgFloodFill(data, w, h, floodBg.fn, Boolean(floodBg.greenSpill));
    }
  }

  if (exteriorHaloCleanup) {
    removeEnclosedDarkBgHoles(
      data,
      w,
      h,
      typeof exteriorHaloCleanup === 'object'
        ? { isDarkFn: isDarkCrystalHalo, requireExteriorTouch: true, ...exteriorHaloCleanup }
        : { minArea: 150, maxOutlineThick: 2, isDarkFn: isDarkCrystalHalo, requireExteriorTouch: true },
    );
  }

  if (enclosedHoleCleanup) {
    removeEnclosedDarkBgHoles(
      data,
      w,
      h,
      typeof enclosedHoleCleanup === 'object' ? enclosedHoleCleanup : {},
    );
  }

  if (outlineCleanup || restoreOutline) {
    cleanExteriorOutline(data, w, h, { restoreOutline });
  }

  anchorToEndesga32(data, w, h, { strength: anchorStrength });

  if (binaryAlpha) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) {
        data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 0;
      } else {
        data[i + 3] = 255;
      }
    }
  }

  // Sharp palette quantization with dither: 0 (zero photographic dithering)
  const pngBuf = await sharp(Buffer.from(data), { raw: { width: w, height: h, channels: 4 } })
    .png({ palette: true, colours: 256, dither: 0, compressionLevel: 9 })
    .toBuffer();

  let finalSharp = sharp(pngBuf).ensureAlpha();
  if (binaryAlpha) {
    const { data: qData, info } = await finalSharp.raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < qData.length; i += 4) {
      if (qData[i + 3] < 128) {
        qData[i] = 0; qData[i + 1] = 0; qData[i + 2] = 0; qData[i + 3] = 0;
      } else {
        qData[i + 3] = 255;
      }
    }
    finalSharp = sharp(qData, { raw: { width: info.width, height: info.height, channels: 4 } });
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const webpBuf = await finalSharp.webp({ lossless: true, effort: 6 }).toBuffer();
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.writeFileSync(outPath, webpBuf);
      break;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 80 * (attempt + 1)));
    }
  }
}

async function processSingleImage(srcPath, targetW, targetH, outPath, opts = {}) {
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const snapped = resampleNearestCenter(data, info.width, info.height, targetW, targetH, {
    fit: opts.fit || 'cover',
  });
  await toIndexedWebp(snapped, targetW, targetH, outPath, opts);
}

async function sliceGridPixel(srcPath, cols, rows, names, outDir, targetW, targetH, opts = {}) {
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const entry = names[idx];
      if (!entry) continue;

      const name = typeof entry === 'string' ? entry : entry.name;
      const w = typeof entry === 'object' && entry.w ? entry.w : targetW;
      const h = typeof entry === 'object' && entry.h ? entry.h : targetH;
      const cellOutDir = typeof entry === 'object' && entry.outDir ? entry.outDir : outDir;
      const cellOpts = typeof entry === 'object' ? { ...opts, ...entry } : opts;
      const trimPct = cellOpts.trimPct ?? 0.04;
      const trimX = Math.floor(cellW * trimPct);
      const trimY = Math.floor(cellH * trimPct);

      const { data, info } = await sharp(srcPath)
        .extract({
          left: c * cellW + trimX,
          top: r * cellH + trimY,
          width: cellW - trimX * 2,
          height: cellH - trimY * 2,
        })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      if (cellOpts.floodBeforeResample && cellOpts.floodBg) {
        const mode = cellOpts.floodBg.mode === 'auto'
          ? detectCornerBgMode(data, info.width, info.height)
          : cellOpts.floodBg.mode;
        if (mode === 'green') {
          removeExteriorBgFloodFill(data, info.width, info.height, isChromaGreen, true);
        } else if (mode === 'navy') {
          removeExteriorBgFloodFill(data, info.width, info.height, isDarkNavyBg, false);
        } else if (typeof cellOpts.floodBg.fn === 'function') {
          removeExteriorBgFloodFill(data, info.width, info.height, cellOpts.floodBg.fn, Boolean(cellOpts.floodBg.greenSpill));
        }
      }

      const snapped = resampleNearestCenter(data, info.width, info.height, w, h, {
        fit: cellOpts.fit || 'cover',
      });

      const finalOpts = cellOpts.floodBeforeResample
        ? { ...cellOpts, floodBg: null }
        : cellOpts;

      await toIndexedWebp(snapped, w, h, path.join(cellOutDir, `${name}.webp`), finalOpts);
    }
  }
}

export async function extractChibiCell(srcPath, cols, rows, col, row, targetW, targetH) {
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

  // Remove exterior chroma-green (or dark navy fallback if sheet wasn't green)
  const bgMode = detectCornerBgMode(data, info.width, info.height);
  if (bgMode === 'navy') {
    removeExteriorBgFloodFill(data, info.width, info.height, isDarkNavyBg, false);
  } else {
    removeExteriorBgFloodFill(data, info.width, info.height, isChromaGreen, true);
  }

  // Tight opaque bounding box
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
  const croppedRaw = new Uint8Array(cropW * cropH * 4);
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      const si = ((minY + y) * info.width + (minX + x)) * 4;
      const di = (y * cropW + x) * 4;
      croppedRaw[di] = data[si];
      croppedRaw[di + 1] = data[si + 1];
      croppedRaw[di + 2] = data[si + 2];
      croppedRaw[di + 3] = data[si + 3];
    }
  }

  const inner = resampleNearestCenter(croppedRaw, cropW, cropH, targetW - 2, targetH - 2, {
    fit: 'contain',
  });

  const padded = new Uint8Array(targetW * targetH * 4);
  for (let y = 0; y < targetH - 2; y++) {
    for (let x = 0; x < targetW - 2; x++) {
      const si = (y * (targetW - 2) + x) * 4;
      const di = ((y + 1) * targetW + (x + 1)) * 4;
      padded[di] = inner[si];
      padded[di + 1] = inner[si + 1];
      padded[di + 2] = inner[si + 2];
      padded[di + 3] = inner[si + 3];
    }
  }

  cleanExteriorOutline(padded, targetW, targetH, { restoreOutline: bgMode === 'navy' });
  anchorToEndesga32(padded, targetW, targetH, { strength: 0.4 });
  return padded;
}

export function flipHorizontal(buf, w, h) {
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

function blitDirectFrame(atlasBuf, atlasW, ox, oy, srcBuf, sw, sh) {
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const si = (y * sw + x) * 4;
      if (srcBuf[si + 3] === 0) continue;
      const tx = ox + x;
      const ty = oy + y;
      if (tx < 0 || ty < 0 || tx >= atlasW) continue;
      const di = (ty * atlasW + tx) * 4;
      atlasBuf[di] = srcBuf[si];
      atlasBuf[di + 1] = srcBuf[si + 1];
      atlasBuf[di + 2] = srcBuf[si + 2];
      atlasBuf[di + 3] = 255;
    }
  }
}

function blitAnimatedFrame(atlasBuf, atlasW, ox, oy, srcBuf, sw, sh, frame, walking = false) {
  const splitY = Math.floor(sh * 0.62);
  const upperDy = frame % 2 === 1 ? 1 : 0;
  const upperDx = walking && frame === 1 ? -1 : walking && frame === 3 ? 1 : 0;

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
    } else if (kind === 'firework_crate') {
      pp.shaded(cx - 8, cy - 4, 16, 13, ol, '#3e2731', '#733e39', '#b86f50');
      pp.rect(cx - 6, cy + 1, 12, 2, '#feae34');
      pp.shaded(cx - 5, cy - 9, 4, 6, ol, '#a22633', '#e43b44', '#fee761');
      pp.shaded(cx + 1, cy - 10, 4, 7, ol, '#124e89', '#0099db', f % 2 === 0 ? '#2ce8f5' : '#ffffff');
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

function resolveGeneratedFile(nameOrFile, { required = false } = {}) {
  const candidates = [];
  const ext = path.extname(nameOrFile);
  if (ext) {
    candidates.push(path.join(GEN_DIR, nameOrFile));
    const stem = nameOrFile.slice(0, -ext.length);
    for (const alt of ['.png', '.jpg', '.jpeg', '.webp']) {
      if (alt !== ext.toLowerCase()) candidates.push(path.join(GEN_DIR, stem + alt));
    }
  } else {
    for (const alt of ['.png', '.jpg', '.jpeg', '.webp']) {
      candidates.push(path.join(GEN_DIR, nameOrFile + alt));
    }
  }

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }

  if (required) {
    throw new Error(`MISSING MANIFEST ASSET: Expected "${nameOrFile}" (.png or .jpg) in ${GEN_DIR}/`);
  }
  return null;
}

async function runOptionalM2Modules(context) {
  const tilesetModPath = path.resolve('scripts/lib/tileset-builder.mjs');
  if (fs.existsSync(tilesetModPath)) {
    const mod = await import('./lib/tileset-builder.mjs');
    const fn = mod.buildTilesets || mod.default;
    if (typeof fn === 'function') {
      await fn(context);
    }
  }
  const uiFxModPath = path.resolve('scripts/lib/ui-fx-builder.mjs');
  if (fs.existsSync(uiFxModPath)) {
    const mod = await import('./lib/ui-fx-builder.mjs');
    await mod.buildUiFxSprites(context);
  }
}

async function tryCustomNathaliaModule(context) {
  const nathModPath = path.resolve('scripts/lib/nathalia-sprites.mjs');
  if (fs.existsSync(nathModPath)) {
    const mod = await import('./lib/nathalia-sprites.mjs');
    const fn = mod.buildNathaliaSprites || mod.default;
    if (typeof fn === 'function') {
      return await fn(context);
    }
  }
  return null;
}

const CREATURE_KEYS = new Set([
  'soren_idle',
  'soren_fly',
  'soren_fly_a',
  'soren_fly_b',
  'bico_metal_idle',
  'jacob_lobo_idle',
  'ezylryb_idle',
  'gylfie_idle',
  'twilight_coruja_idle',
  'molly_idle',
  'rowlet_idle',
  'pikachu_idle',
  'eevee_idle',
  'lagartixa_idle',
]);

async function extractPropCell(srcPath, cols, rows, col, row, targetW, targetH) {
  const meta = await sharp(srcPath).metadata();
  const cellW = Math.floor(meta.width / cols);
  const cellH = Math.floor(meta.height / rows);
  // Standard 32x32 props sit centered at [8..40] inside 48x48 cell; 48x48 props (vitral_klein) fill the full cell
  const inset = targetW === 48 && cellW === 48 ? 0 : Math.floor((cellW - targetW) / 2);
  const extractW = targetW === 48 ? cellW : Math.min(cellW - inset * 2, targetW);
  const extractH = targetH === 48 ? cellH : Math.min(cellH - inset * 2, targetH);

  const { data, info } = await sharp(srcPath)
    .extract({
      left: col * cellW + Math.max(0, inset),
      top: row * cellH + Math.max(0, inset),
      width: extractW,
      height: extractH,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const snapped = (info.width === targetW && info.height === targetH)
    ? new Uint8Array(data)
    : resampleNearestCenter(data, info.width, info.height, targetW, targetH, { fit: 'contain' });

  for (let i = 0; i < snapped.length; i += 4) {
    if (snapped[i + 3] < 128) {
      snapped[i] = 0; snapped[i + 1] = 0; snapped[i + 2] = 0; snapped[i + 3] = 0;
    } else {
      snapped[i + 3] = 255;
    }
  }
  anchorToEndesga32(snapped, targetW, targetH, { strength: 0.4 });
  return snapped;
}

function animatePropFrame(baseBuf, w, h, kind, frame) {
  const out = new Uint8Array(baseBuf);
  if (frame === 0) return out;
  const setPx = (x, y, hex) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const [r, g, b] = hexToRgb(hex);
    const i = (y * w + x) * 4;
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = 255;
  };
  if (kind === 'save_point' || kind === 'brilho_2008') {
    if (frame % 2 === 1) {
      setPx(6, 6, '#ffffff');
      setPx(25, 8, '#2ce8f5');
      setPx(16, 15, '#ffffff');
    }
  } else if (kind === 'fogueira') {
    if (frame === 1) {
      setPx(15, 6, '#fee761');
      setPx(18, 9, '#ffffff');
    } else if (frame === 2) {
      setPx(17, 5, '#feae34');
      setPx(14, 10, '#fee761');
    } else if (frame === 3) {
      setPx(16, 7, '#ffffff');
    }
  } else if (kind === 'garrafa_klein' || kind === 'bancada_bio') {
    if (frame % 2 === 1) {
      setPx(14, 12, '#ffffff');
      setPx(17, 14, '#2ce8f5');
    }
  } else if (kind === 'bolo_12jan') {
    const dy = frame % 2 === 1 ? -1 : 0;
    for (const cx of [11, 16, 21]) {
      setPx(cx, 7 + dy, '#ffffff');
    }
  } else if (kind === 'vitral_klein') {
    if (frame % 2 === 1) {
      setPx(21, 19, '#2ce8f5');
      setPx(27, 30, '#f6757a');
    }
  } else if (kind === 'mesa_som') {
    if (frame % 2 === 1) {
      setPx(8, 21, '#fee761');
      setPx(16, 21, '#ffffff');
    }
  } else if (kind === 'firework_crate') {
    if (frame === 2) {
      setPx(10, 4, '#fee761');
      setPx(17, 3, '#2ce8f5');
    }
  }
  return out;
}

async function buildCharactersAtlasLegacy() {
  const s1 = resolveGeneratedFile('overworld_sprites_1.jpg', { required: true });
  const s2 = resolveGeneratedFile('overworld_sprites_2.jpg', { required: true });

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
  const atlasW = 160;
  const rows = [];
  let totalH = 0;

  const pushRow = (key, w, h) => {
    rows.push({ key, y: totalH, w, h });
    totalH += h;
  };

  pushRow('nathalia_idle_down', 40, 52);
  pushRow('nathalia_idle_up', 40, 52);
  pushRow('nathalia_idle_right', 40, 52);
  pushRow('nathalia_idle_left', 40, 52);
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
  fillFrames('nathalia_idle_up', nathUp, null, 40, 52, false);
  fillFrames('nathalia_idle_right', nathRight, null, 40, 52, false);
  fillFrames('nathalia_idle_left', nathLeft, null, 40, 52, false);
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

  await toIndexedWebp(atlasBuf, atlasW, totalH, 'public/assets/sprites/characters_atlas.webp', {
    binaryAlpha: true,
    anchorStrength: 0.4,
  });
  fs.mkdirSync('src/generated', { recursive: true });
  fs.writeFileSync('src/generated/characters_atlas.json', JSON.stringify({ width: atlasW, height: totalH, frames }, null, 2));
  console.log(`✓ Built characters_atlas.webp (${atlasW}x${totalH}, ${rows.length} rows, legacy fallback)`);
}

async function buildLegacyFromJpg() {
  // 1. Cutscenes (480x320)
  for (const [src, name] of [
    ['cap1_praia_restinga.jpg', 'cap1_praia_restinga'],
    ['cap2_penhasco_gahoole.jpg', 'cap2_penhasco_gahoole'],
    ['cap3_lapush_bioluminescencia.jpg', 'cap3_lapush_bioluminescencia'],
    ['cap4_palco_bandas.jpg', 'cap4_palco_bandas'],
    ['cap5_verona_sacada.jpg', 'cap5_verona_sacada'],
    ['cap6_pier_12jan.jpg', 'cap6_pier_12jan'],
  ]) {
    const srcPath = resolveGeneratedFile(src, { required: true });
    await processSingleImage(srcPath, 480, 320, `public/assets/cutscenes/${name}.webp`, {
      anchorStrength: 0.3,
    });
  }

  // 2. Keepsake Gifts & Album Photos (320x200)
  await sliceGridPixel(
    resolveGeneratedFile('keepsakes_gifts_grid.jpg', { required: true }),
    3, 2, ['gift_1', 'gift_2', 'gift_3', 'gift_4', 'gift_5', 'gift_6'],
    'public/assets/keepsakes', 320, 200,
    { anchorStrength: 0.32 },
  );
  await sliceGridPixel(
    resolveGeneratedFile('keepsakes_photos_grid.jpg', { required: true }),
    3, 2, ['photo_1', 'photo_2', 'photo_3', 'photo_4', 'photo_5', 'photo_6'],
    'public/assets/keepsakes', 320, 200,
    { anchorStrength: 0.32 },
  );

  // 3. 36 Portraits (strictly 64x64)
  await sliceGridPixel(
    resolveGeneratedFile('portraits_sheet_1.jpg', { required: true }),
    4, 4,
    ['nathalia_ironica', 'nathalia_derretida', 'nathalia_cientista', 'nathalia_emocionada', 'bruno_sorrindo', 'bruno_emocionado', 'bruno_susto_pulo', 'bruno_rindo', 'bruno_desconfiado', 'molly_curiosa', 'molly_ronronando', 'soren_solene', 'soren_feliz', 'soren_sem_elmo', 'ezylryb_sabio', 'gylfie_estrelas'],
    'public/assets/portraits', 64, 64,
    { anchorStrength: 0.32 },
  );
  await sliceGridPixel(
    resolveGeneratedFile('portraits_sheet_2.jpg', { required: true }),
    4, 4,
    ['twilight_bardo', 'rowlet_fofo', 'pikachu_faisca', 'eevee_fofo', 'bella_ironica', 'edward_treaty', 'jacob_fogueira', 'alice_visao', 'charlie_pai', 'alvaro_astra', 'isabela_astra', 'warpaint_emily', 'warpaint_jennylee', 'warpaint_theresa', 'warpaint_stella', 'julieta_afiada'],
    'public/assets/portraits', 64, 64,
    { anchorStrength: 0.32 },
  );
  await sliceGridPixel(
    resolveGeneratedFile('portraits_sheet_3.jpg', { required: true }),
    2, 2,
    ['romeu_teatral', 'mercuccio_sagaz', 'lagartixa_diretora', 'futuro_amigo'],
    'public/assets/portraits', 64, 64,
    { anchorStrength: 0.32 },
  );

  // 4. Battle Bosses (128x128 with exterior BFS flood-fill + outline cleanup)
  await sliceGridPixel(
    resolveGeneratedFile('bosses_grid.jpg', { required: true }),
    2, 2,
    ['boss_twilight_owl', 'boss_quorum_tide', 'boss_verona_tragedy', 'boss_molly_gifts'],
    'public/assets/sprites', 128, 128,
    {
      binaryAlpha: true,
      floodBeforeResample: true,
      floodBg: { mode: 'navy' },
      outlineCleanup: true,
      restoreOutline: true,
      anchorStrength: 0.38,
    },
  );

  // 5. Overworld Atlas
  await buildCharactersAtlasLegacy();

  // 6. Optional M2 modules
  await runOptionalM2Modules({
    genDir: GEN_DIR,
    resolveGeneratedFile,
    toIndexedWebp,
    resampleNearestCenter,
    anchorToEndesga32,
    removeExteriorBgFloodFill,
    cleanExteriorOutline,
  });
}

function normalizeManifest(raw) {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (Array.isArray(raw.calls)) list = raw.calls;
  else if (Array.isArray(raw.sheets)) list = raw.sheets;
  else if (Array.isArray(raw.entries)) list = raw.entries;
  else if (Array.isArray(raw.items)) list = raw.items;
  else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        list.push({ id: k, ...v });
      }
    }
  }

  const byKey = new Map();
  for (const item of list) {
    const key = item.id || item.name || item.key || path.basename(item.filename || item.file || item.outputFile || '', path.extname(item.filename || item.file || item.outputFile || ''));
    if (key) byKey.set(key, item);
  }
  return { list, byKey };
}

function entryFile(entry, fallbackStem) {
  return entry?.filename || entry?.file || entry?.outputFile || entry?.output || fallbackStem;
}

async function buildCharactersAtlasFromManifest(manifest, nathEntry, ow1Entry, ow2Entry, ow3Entry, propsEntry, bossEntry) {
  const nathPath = resolveGeneratedFile(entryFile(nathEntry, 'nathalia_4dir_sheet'), { required: true });
  const s1Path = resolveGeneratedFile(entryFile(ow1Entry, 'overworld_sprites_1'), { required: true });
  const s2Path = resolveGeneratedFile(entryFile(ow2Entry, 'overworld_sprites_2'), { required: true });
  const s3Path = resolveGeneratedFile(entryFile(ow3Entry, 'overworld_sprites_3'), { required: false });
  const propsPath = resolveGeneratedFile(entryFile(propsEntry, 'scene_props_sheet'), { required: false });

  const helperCtx = {
    genDir: GEN_DIR,
    manifest,
    nathPath,
    s1Path,
    s2Path,
    extractChibiCell,
    flipHorizontal,
    toIndexedWebp,
    resampleNearestCenter,
    anchorToEndesga32,
    removeExteriorBgFloodFill,
    cleanExteriorOutline,
  };

  const ATLAS_SCALE = 2;

  // Optional M2 Nathália custom processor
  const customNath = await tryCustomNathaliaModule(helperCtx);
  const { buildSorenDirectionalRows } = await import('./lib/soren-sprites.mjs');
  const sorenRows = await buildSorenDirectionalRows({ ...helperCtx, atlasScale: ATLAS_SCALE });

  let nathRows;
  if (customNath && customNath.rows) {
    nathRows = customNath.rows;
  } else {
    // Extract 4x4 grid from nathalia_4dir_sheet:
    // Row 0: 4 walk_down frames
    // Row 1: 4 walk_up frames
    // Row 2: 4 walk_right frames (mirrored cleanly for walk_left)
    // Row 3: col 0 idle_down, col 1 idle_up, col 2 idle_right, col 3 idle_down_blink
    const walkDown = [];
    const walkUp = [];
    const walkRight = [];
    for (let c = 0; c < 4; c++) {
      walkDown.push(await extractChibiCell(nathPath, 4, 4, c, 0, 40, 52));
      walkUp.push(await extractChibiCell(nathPath, 4, 4, c, 1, 40, 52));
      walkRight.push(await extractChibiCell(nathPath, 4, 4, c, 2, 40, 52));
    }
    const walkLeft = walkRight.map((f) => flipHorizontal(f, 40, 52));

    const idleDown = await extractChibiCell(nathPath, 4, 4, 0, 3, 40, 52);
    const idleUp = await extractChibiCell(nathPath, 4, 4, 1, 3, 40, 52);
    const idleRight = await extractChibiCell(nathPath, 4, 4, 2, 3, 40, 52);
    const idleBlink = await extractChibiCell(nathPath, 4, 4, 3, 3, 40, 52);
    const idleLeft = flipHorizontal(idleRight, 40, 52);

    nathRows = [
      { key: 'nathalia_idle_down', w: 40, h: 52, frames: [idleDown, idleDown, idleBlink, idleDown], direct: true },
      { key: 'nathalia_idle_up', w: 40, h: 52, frames: [idleUp], direct: false },
      { key: 'nathalia_idle_right', w: 40, h: 52, frames: [idleRight], direct: false },
      { key: 'nathalia_idle_left', w: 40, h: 52, frames: [idleLeft], direct: false },
      { key: 'nathalia_walk_down', w: 40, h: 52, frames: walkDown, direct: true },
      { key: 'nathalia_walk_up', w: 40, h: 52, frames: walkUp, direct: true },
      { key: 'nathalia_walk_right', w: 40, h: 52, frames: walkRight, direct: true },
      { key: 'nathalia_walk_left', w: 40, h: 52, frames: walkLeft, direct: true },
    ];
  }

  if (ATLAS_SCALE === 2) {
    nathRows = nathRows.map((nr) => {
      if (nr.direct) {
        const scaledFrames = nr.frames.map((f) => scale2xBuf(f, nr.w, nr.h));
        if (nr.key === 'nathalia_idle_down' && scaledFrames.length >= 4) {
          // Keep mouth/chin (y >= 40) pixel-locked to frame 0 across blink frame 2
          const sw = nr.w * 2;
          for (let y = 40; y < 56; y++) {
            for (let x = 0; x < sw; x++) {
              const p = (y * sw + x) * 4;
              scaledFrames[2][p] = scaledFrames[0][p];
              scaledFrames[2][p + 1] = scaledFrames[0][p + 1];
              scaledFrames[2][p + 2] = scaledFrames[0][p + 2];
              scaledFrames[2][p + 3] = scaledFrames[0][p + 3];
            }
          }
        }
        return {
          ...nr,
          w: nr.w * 2,
          h: nr.h * 2,
          frames: scaledFrames,
        };
      }
      const f4 = [];
      for (let f = 0; f < 4; f++) {
        const tmp = new Uint8Array(nr.w * nr.h * 4);
        blitAnimatedFrame(tmp, nr.w, 0, 0, nr.frames[0], nr.w, nr.h, f, false);
        f4.push(scale2xBuf(tmp, nr.w, nr.h));
      }
      return {
        ...nr,
        w: nr.w * 2,
        h: nr.h * 2,
        frames: f4,
        direct: true,
      };
    });
  }

  const defaultOw1Slots = [
    'bruno_idle', 'bella_idle', 'edward_idle', 'jacob_idle',
    'alice_idle', 'charlie_idle', 'emily_kokal_idle', 'jenny_lee_idle',
    'theresa_wayman_idle', 'stella_mozgawa_idle', 'alvaro_astra_idle', 'isabela_astra_idle',
    'julieta_idle', 'romeu_idle', 'mercuccio_idle', 'gandalf_idle',
  ];
  const defaultOw2Slots = [
    'frodo_idle', 'sam_idle', 'aragorn_idle', 'legolas_idle',
    'gimli_idle', 'futuro_biotech_idle', 'futuro_show_idle', 'futuro_farol_idle',
    'ezylryb_idle', 'gylfie_idle', 'twilight_coruja_idle', 'molly_idle',
    'rowlet_idle', 'pikachu_idle', 'eevee_idle', 'lagartixa_idle',
  ];

  const ow1Slots = ow1Entry?.slots || defaultOw1Slots;
  const ow2Slots = ow2Entry?.slots || defaultOw2Slots;
  const ow1Cols = ow1Entry?.cols || 4;
  const ow1Rows = ow1Entry?.rows || 4;
  const ow2Cols = ow2Entry?.cols || 4;
  const ow2Rows = ow2Entry?.rows || 4;

  const extractedEntries = [];
  const collectSheet = async (sheetPath, cols, rows, slots) => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const slot = slots[r * cols + c];
        if (!slot) continue;
        const key = typeof slot === 'string' ? slot : slot.key || slot.name;
        if (!key) continue;
        const isCreature = typeof slot === 'object' && slot.w ? slot.w <= 36 : CREATURE_KEYS.has(key);
        const w = ((typeof slot === 'object' && slot.w) || (isCreature ? 36 : 40)) * ATLAS_SCALE;
        const h = ((typeof slot === 'object' && slot.h) || (isCreature ? 36 : 52)) * ATLAS_SCALE;
        extractedEntries.push({ key, sheetPath, cols, rows, c, r, w, h });
      }
    }
  };

  await collectSheet(s1Path, ow1Cols, ow1Rows, ow1Slots);
  await collectSheet(s2Path, ow2Cols, ow2Rows, ow2Slots);

  if (s3Path) {
    const defaultOw3Slots = [
      'caetano_astra_idle', 'astra_baterista_idle', 'astra_guitarrista_idle', 'milena_qeva_idle',
      'conrad_qeva_idle', 'vitor_qeva_idle', 'jacob_lobo_idle', 'soren_fly_a',
      'soren_fly_b', 'bico_metal_idle', null, null,
    ];
    const ow3Slots = (ow3Entry?.slots || defaultOw3Slots).map((slot) => {
      const k = typeof slot === 'string' ? slot : slot?.key || slot?.name;
      if (k === 'soren_fly_a' || k === 'soren_fly_b') return 'soren_fly';
      return slot;
    });
    await collectSheet(s3Path, ow3Entry?.cols || 4, ow3Entry?.rows || 3, ow3Slots);
  }

  // Guarantee soren_idle is extracted (from bosses_and_title_grid cell 8 if not present in ow1/ow2)
  if (!extractedEntries.some((e) => e.key === 'soren_idle') && bossEntry) {
    const bossPath = resolveGeneratedFile(entryFile(bossEntry, 'bosses_and_title_grid'), { required: true });
    const bCols = bossEntry.cols || 3;
    const bRows = bossEntry.rows || 3;
    const bSlots = bossEntry.slots || [];
    const sorenIdx = bSlots.findIndex((s) => (typeof s === 'string' ? s : s?.key || s?.name) === 'soren_idle');
    const idx = sorenIdx >= 0 ? sorenIdx : 8;
    const sc = idx % bCols;
    const sr = Math.floor(idx / bCols);
    if (sr < bRows) {
      extractedEntries.push({
        key: 'soren_idle',
        sheetPath: bossPath,
        cols: bCols,
        rows: bRows,
        c: sc,
        r: sr,
        w: 36 * ATLAS_SCALE,
        h: 36 * ATLAS_SCALE,
      });
    }
  }

  // Merge paired frames if e.g. soren_idle has two slots (soren_perched + soren_flying) or fallback if soren_idle omitted
  const byKey = new Map();
  const sorenKeySet = new Set(sorenRows.map((r) => r.key));
  for (const item of extractedEntries) {
    if (sorenKeySet.has(item.key)) continue;
    if (!byKey.has(item.key)) byKey.set(item.key, []);
    byKey.get(item.key).push(item);
  }

  const defaultPropSlots = [
    'save_point', 'gift', 'fogueira', 'garrafa_klein',
    'bancada_bio', 'bolo_12jan', 'firework_crate', 'canga',
    'placa_treaty', 'brilho_2008', 'vitral_klein', 'poster_gloria',
    'mesa_som', 'placa_moria_enigmas', 'mesa_lembas', 'escada_madeira',
    'balcao_pedra', 'tripod_foto', 'prop_generic', 'barco_travessia',
  ];
  const propSlots = propsEntry?.slots || defaultPropSlots;
  const propCols = propsEntry?.cols || 4;
  const propRows = propsEntry?.rows || 5;
  const propEntries = [];
  if (propsPath) {
    for (let r = 0; r < propRows; r++) {
      for (let c = 0; c < propCols; c++) {
        const slot = propSlots[r * propCols + c];
        if (!slot) continue;
        const pk = typeof slot === 'string' ? slot : slot.key || slot.name;
        if (!pk) continue;
        const sz = (pk === 'vitral_klein' || pk === 'placa_treaty' || pk === 'barco_travessia') ? 48 : 32;
        propEntries.push({ kind: pk, c, r, w: sz, h: sz });
      }
    }
  } else {
    for (const pk of ['save_point', 'gift', 'fogueira', 'garrafa_klein', 'bancada_bio', 'bolo_12jan', 'firework_crate', 'prop_generic']) {
      propEntries.push({ kind: pk, c: -1, r: -1, w: 32, h: 32 });
    }
  }

  const atlasW = 192 * ATLAS_SCALE; // 4 * 96px at 2x HD to fit vitral_klein_idle (96x96) cleanly
  const rowsMeta = [];
  let totalH = 0;
  const pushRow = (key, w, h) => {
    rowsMeta.push({ key, y: totalH, w, h });
    totalH += h;
  };

  for (const nr of nathRows) pushRow(nr.key, nr.w, nr.h);
  for (const sr of sorenRows) pushRow(sr.key, sr.w, sr.h);
  for (const [k, items] of byKey.entries()) pushRow(k, items[0].w, items[0].h);
  for (const pe of propEntries) pushRow(`${pe.kind}_idle`, pe.w * ATLAS_SCALE, pe.h * ATLAS_SCALE);

  const atlasBuf = new Uint8Array(atlasW * totalH * 4);
  const frames = {};
  let rIdx = 0;

  for (const nr of nathRows) {
    const row = rowsMeta[rIdx++];
    frames[row.key] = [];
    for (let f = 0; f < 4; f++) {
      const fx = f * row.w;
      if (nr.direct) {
        blitDirectFrame(atlasBuf, atlasW, fx, row.y, nr.frames[f % nr.frames.length], row.w, row.h);
      } else {
        blitAnimatedFrame(atlasBuf, atlasW, fx, row.y, nr.frames[0], row.w, row.h, f, false);
      }
      frames[row.key].push({ x: fx, y: row.y, w: row.w, h: row.h });
    }
  }

  for (const sr of sorenRows) {
    const row = rowsMeta[rIdx++];
    frames[row.key] = [];
    for (let f = 0; f < 4; f++) {
      const fx = f * row.w;
      blitDirectFrame(atlasBuf, atlasW, fx, row.y, sr.frames[f % sr.frames.length], row.w, row.h);
      frames[row.key].push({ x: fx, y: row.y, w: row.w, h: row.h });
    }
  }

  for (const [k, items] of byKey.entries()) {
    const row = rowsMeta[rIdx++];
    frames[k] = [];
    let cellA = await extractChibiCell(items[0].sheetPath, items[0].cols, items[0].rows, items[0].c, items[0].r, row.w, row.h);
    const cellB = items[1]
      ? await extractChibiCell(items[1].sheetPath, items[1].cols, items[1].rows, items[1].c, items[1].r, row.w, row.h)
      : null;

    // Clean Twilight/Crepúsculo overworld sprite from PixelLab 128x128 master (zero green bleed, matches boss!)
    if (k === 'twilight_coruja_idle') {
      const cleanTwPath = 'assets-raw/pixellab/boss_twilight_owl_clean.png';
      if (fs.existsSync(cleanTwPath)) {
        const { data: twData, info: twInfo } = await sharp(cleanTwPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        const twBuf = new Uint8Array(twData);
        let minX = twInfo.width, minY = twInfo.height, maxX = -1, maxY = -1;
        for (let y = 0; y < twInfo.height; y++) {
          for (let x = 0; x < twInfo.width; x++) {
            const p = (y * twInfo.width + x) * 4;
            if (twBuf[p + 3] < 128) {
              twBuf[p] = 0; twBuf[p + 1] = 0; twBuf[p + 2] = 0; twBuf[p + 3] = 0;
            } else {
              twBuf[p + 3] = 255;
              if (x < minX) minX = x; if (x > maxX) maxX = x;
              if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= minX) {
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          const cropped = new Uint8Array(cw * ch * 4);
          for (let y = 0; y < ch; y++) {
            for (let x = 0; x < cw; x++) {
              const si = ((minY + y) * twInfo.width + (minX + x)) * 4;
              const di = (y * cw + x) * 4;
              cropped[di] = twBuf[si]; cropped[di + 1] = twBuf[si + 1]; cropped[di + 2] = twBuf[si + 2]; cropped[di + 3] = twBuf[si + 3];
            }
          }
          const inner = resampleNearestCenter(cropped, cw, ch, row.w - 4, row.h - 4, { fit: 'contain' });
          const padded = new Uint8Array(row.w * row.h * 4);
          for (let y = 0; y < row.h - 4; y++) {
            for (let x = 0; x < row.w - 4; x++) {
              const si = (y * (row.w - 4) + x) * 4;
              const di = ((y + 2) * row.w + (x + 2)) * 4;
              padded[di] = inner[si]; padded[di + 1] = inner[si + 1]; padded[di + 2] = inner[si + 2]; padded[di + 3] = inner[si + 3];
            }
          }
          cleanExteriorOutline(padded, row.w, row.h, { restoreOutline: true });
          anchorToEndesga32(padded, row.w, row.h, { strength: 0.35 });
          cellA = padded;
        }
      }
    }

    for (let f = 0; f < 4; f++) {
      const fx = f * row.w;
      const src = f % 2 === 1 && cellB ? cellB : cellA;
      if (k === 'soren_fly') {
        blitDirectFrame(atlasBuf, atlasW, fx, row.y, src, row.w, row.h);
      } else {
        blitAnimatedFrame(atlasBuf, atlasW, fx, row.y, src, row.w, row.h, f, false);
      }
      frames[k].push({ x: fx, y: row.y, w: row.w, h: row.h });
    }
    if (k === 'soren_idle' && !frames.soren_idle_down) {
      frames.soren_idle_down = frames[k];
    }
  }

  const PIXELLAB_ATLAS_PROPS = new Set([
    'canga',
    'firework_crate',
    'poster_gloria',
    'mesa_som',
    'placa_moria_enigmas',
    'mesa_lembas',
    'escada_madeira',
    'balcao_pedra',
    'barco_travessia',
  ]);

  for (const pe of propEntries) {
    const row = rowsMeta[rIdx++];
    frames[row.key] = [];
    const plPropPath = PIXELLAB_ATLAS_PROPS.has(pe.kind)
      ? path.join('assets-raw/pixellab/atlas-props', `${pe.kind}.png`)
      : null;
    if (plPropPath && fs.existsSync(plPropPath)) {
      const { data, info } = await sharp(plPropPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let prop2x = (info.width === row.w && info.height === row.h)
        ? new Uint8Array(data)
        : resampleNearestCenter(data, info.width, info.height, row.w, row.h, { fit: 'contain' });
      for (let i = 0; i < prop2x.length; i += 4) {
        if (prop2x[i + 3] < 128) {
          prop2x[i] = 0; prop2x[i + 1] = 0; prop2x[i + 2] = 0; prop2x[i + 3] = 0;
        } else {
          prop2x[i + 3] = 255;
        }
      }
      cleanExteriorOutline(prop2x, row.w, row.h, { restoreOutline: true });
      anchorToEndesga32(prop2x, row.w, row.h, { strength: 0.45 });
      for (let f = 0; f < 4; f++) {
        const fx = f * row.w;
        const frameBuf = new Uint8Array(prop2x);
        // Subtle interior-only accent shimmer on glowing rune/console/firework props
        if (f % 2 === 1 && (pe.kind === 'placa_moria_enigmas' || pe.kind === 'mesa_som' || pe.kind === 'firework_crate')) {
          for (let i = 0; i < frameBuf.length; i += 4) {
            if (frameBuf[i + 3] === 0) continue;
            if (frameBuf[i] === 0 && frameBuf[i + 1] === 153 && frameBuf[i + 2] === 219) {
              frameBuf[i] = 44; frameBuf[i + 1] = 232; frameBuf[i + 2] = 245;
            }
          }
        }
        const blitY = pe.kind === 'barco_travessia' && f % 2 === 1 ? row.y + 1 : row.y;
        blitDirectFrame(atlasBuf, atlasW, fx, blitY, frameBuf, row.w, row.h);
        frames[row.key].push({ x: fx, y: row.y, w: row.w, h: row.h });
      }
    } else if (propsPath && pe.c >= 0) {
      const baseProp = await extractPropCell(propsPath, propCols, propRows, pe.c, pe.r, pe.w, pe.h);
      for (let f = 0; f < 4; f++) {
        const fx = f * row.w;
        const animBuf = animatePropFrame(baseProp, pe.w, pe.h, pe.kind, f);
        const outBuf = ATLAS_SCALE === 2 ? scale2xBuf(animBuf, pe.w, pe.h) : animBuf;
        blitDirectFrame(atlasBuf, atlasW, fx, row.y, outBuf, row.w, row.h);
        frames[row.key].push({ x: fx, y: row.y, w: row.w, h: row.h });
      }
    } else {
      const tmpW = 128;
      const tmpBuf = new Uint8Array(tmpW * 32 * 4);
      drawPropRow(tmpBuf, tmpW, 0, pe.kind);
      for (let f = 0; f < 4; f++) {
        const fx = f * row.w;
        const cell = new Uint8Array(32 * 32 * 4);
        for (let y = 0; y < 32; y++) {
          for (let x = 0; x < 32; x++) {
            const si = (y * tmpW + (f * 32 + x)) * 4;
            const di = (y * 32 + x) * 4;
            cell[di] = tmpBuf[si]; cell[di + 1] = tmpBuf[si + 1]; cell[di + 2] = tmpBuf[si + 2]; cell[di + 3] = tmpBuf[si + 3];
          }
        }
        const outBuf = ATLAS_SCALE === 2 ? scale2xBuf(cell, 32, 32) : cell;
        blitDirectFrame(atlasBuf, atlasW, fx, row.y, outBuf, row.w, row.h);
        frames[row.key].push({ x: fx, y: row.y, w: row.w, h: row.h });
      }
    }
  }

  await toFullColorLosslessWebp(atlasBuf, atlasW, totalH, 'public/assets/sprites/characters_atlas.webp', {
    binaryAlpha: true,
  });
  fs.mkdirSync('src/generated', { recursive: true });
  fs.writeFileSync(
    'src/generated/characters_atlas.json',
    JSON.stringify({ width: atlasW, height: totalH, scale: ATLAS_SCALE, frames }, null, 2),
  );
  console.log(`✓ Built HD ${ATLAS_SCALE}x animated characters_atlas.webp (${atlasW}x${totalH}, ${rowsMeta.length} rows)`);
}

async function buildFromManifest() {
  const rawManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const { list, byKey } = normalizeManifest(rawManifest);

  // Verify ALL manifest-declared files exist upfront (no silent legacy fallback)
  const missing = [];
  for (const item of list) {
    const fname = entryFile(item, item.id || item.name || '');
    if (!fname) continue;
    if (!resolveGeneratedFile(fname, { required: false })) {
      missing.push(fname);
    }
  }
  if (missing.length > 0) {
    throw new Error(`STRICT MANIFEST CHECK FAILED — missing ${missing.length} Nano Banana sheet(s) in ${GEN_DIR}/:\n  - ${missing.join('\n  - ')}`);
  }

  // 1. 7 Cutscenes (9:16 vertical 540x960 HD full-color lossless)
  const cutsceneDefaults = [
    'cap1_praia_restinga',
    'cap2_penhasco_gahoole',
    'cap2_travessia_barco',
    'cap3_lapush_bioluminescencia',
    'cap4_palco_bandas',
    'cap_lotr_terra_media',
    'cap5_verona_sacada',
    'cap6_pier_12jan',
  ];
  for (const name of cutsceneDefaults) {
    const entry = byKey.get(name);
    const srcPath = resolveGeneratedFile(entryFile(entry, name), { required: true });
    const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let outBuf;
    if (info.width === 270 && info.height === 480) {
      outBuf = scale2xBuf(new Uint8Array(data), 270, 480);
    } else if (info.width === 540 && info.height === 960) {
      outBuf = new Uint8Array(data);
    } else {
      outBuf = resampleNearestCenter(data, info.width, info.height, 540, 960, { fit: 'cover' });
    }
    const qPng = await sharp(Buffer.from(outBuf), { raw: { width: 540, height: 960, channels: 4 } })
      .png({ palette: true, colours: 128, dither: 0, compressionLevel: 9 })
      .toBuffer();
    const { data: qRaw } = await sharp(qPng).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    await toFullColorLosslessWebp(qRaw, 540, 960, `public/assets/cutscenes/${name}.webp`);
  }

  // 2. 3 Portrait 4x4 sheets -> 256x256 full-color lossless WebP
  const portraitSheets = [
    {
      id: 'portraits_sheet_1',
      slots: [
        'nathalia_ironica', 'nathalia_derretida', 'nathalia_cientista', 'nathalia_emocionada',
        'bruno_sorrindo', 'bruno_emocionado', 'bruno_susto_pulo', 'bruno_rindo',
        'bruno_desconfiado', 'molly_curiosa', 'molly_ronronando', 'soren_solene',
        'soren_feliz', 'soren_sem_elmo', 'ezylryb_sabio', 'gylfie_estrelas',
      ],
    },
    {
      id: 'portraits_sheet_2',
      slots: [
        'twilight_bardo', 'rowlet_fofo', 'pikachu_faisca', 'eevee_fofo',
        'bella_ironica', 'edward_treaty', 'jacob_fogueira', 'alice_visao',
        'charlie_pai', 'alvaro_astra', 'isabela_astra', 'warpaint_emily',
        'warpaint_jennylee', 'warpaint_theresa', 'warpaint_stella', 'julieta_afiada',
      ],
    },
    {
      id: 'portraits_sheet_3',
      slots: [
        'romeu_teatral', 'mercuccio_sagaz', 'lagartixa_diretora', 'futuro_amigo',
        'gandalf_sabio', 'gandalf_fogos', 'frodo_bolseiro', 'sam_leal',
        'aragorn_passolargo', 'legolas_elfo', 'gimli_anao', 'jacob_lobo',
        'caetano_astra', 'milena_qeva', 'conrad_qeva', 'vitor_qeva',
      ],
    },
  ];
  for (const ps of portraitSheets) {
    const entry = byKey.get(ps.id);
    const srcPath = resolveGeneratedFile(entryFile(entry, ps.id), { required: true });
    const slots = entry?.slots || ps.slots;
    await sliceGridFullColor(srcPath, entry?.cols || 4, entry?.rows || 4, slots, 'public/assets/portraits', 256, 256, {
      portraitBorderClean: true,
      pixelize2x: { colours: 64, anchorStrength: 0.16 },
    });
  }

  // Ensure ALL Soren portraits (soren_sem_elmo, soren_solene, soren_feliz) are 100% helmetless
  // with clean #181425 borders and distinct expressions derived from the helmetless base.
  const semElmoPath = 'public/assets/portraits/soren_sem_elmo.webp';
  const felizPath = 'public/assets/portraits/soren_feliz.webp';
  const solenePath = 'public/assets/portraits/soren_solene.webp';
  if (fs.existsSync(semElmoPath) && fs.existsSync(felizPath)) {
    const { data: semRaw } = await sharp(fs.readFileSync(semElmoPath)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { data: felRaw } = await sharp(fs.readFileSync(felizPath)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = 256, H = 256;
    const baseClean = new Uint8Array(semRaw);

    // 1. Clean 1px/3px stray gray border line along edges of soren_sem_elmo
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const onOuterEdge = x <= 10 || x >= W - 11 || y <= 10 || y >= H - 10;
        if (!onOuterEdge) continue;
        const i = (y * W + x) * 4;
        const r = baseClean[i], g = baseClean[i + 1], b = baseClean[i + 2];
        // Replace cool slate/gray border artifacts with solid #181425 (keep warm owl chest/wing at bottom)
        const isWarmOwl = r > b + 16 && r > 90 && y > 180;
        if (!isWarmOwl) {
          baseClean[i] = 24; baseClean[i + 1] = 20; baseClean[i + 2] = 37; baseClean[i + 3] = 255;
        }
      }
    }
    await toFullColorLosslessWebp(baseClean, W, H, semElmoPath);

    // 2. soren_solene: calm, dignified helmetless Soren (soften rosy blush marks inside cheek zone into cream)
    const soleneBuf = new Uint8Array(baseClean);
    for (let y = 122; y <= 156; y++) {
      for (let x = 60; x <= 178; x++) {
        const i = (y * W + x) * 4;
        const r = soleneBuf[i], g = soleneBuf[i + 1], b = soleneBuf[i + 2];
        // Rosy blush strokes have noticeably higher R than G/B inside the cream facial disc
        if (r > 195 && g > 155 && r - g > 22 && g - b < 32) {
          soleneBuf[i] = Math.min(255, r + 6);
          soleneBuf[i + 1] = Math.min(255, g + 26);
          soleneBuf[i + 2] = Math.min(255, b + 28);
        }
      }
    }
    await toFullColorLosslessWebp(soleneBuf, W, H, solenePath);

    // 3. soren_feliz: helmetless Soren with happy closed smiling ^ ^ eyes & joyful cheeks from original soren_feliz
    const felizOut = new Uint8Array(baseClean);
    const dxShift = 6; // Measured exact eye-center offset between soren_feliz and soren_sem_elmo
    for (let y = 100; y <= 158; y++) {
      for (let x = 66; x <= 176; x++) {
        const sx = x + dxShift;
        if (sx < 0 || sx >= W) continue;
        // Restrict cleanly inside the white heart-shaped facial disc ellipse (below forehead V-rim, zero helmet!)
        const nx = (x - 118) / 50;
        const ny = (y - 128) / 30;
        if (nx * nx + ny * ny > 1.0) continue;
        const si = (y * W + sx) * 4;
        const sr = felRaw[si], sg = felRaw[si + 1], sb = felRaw[si + 2];
        // Skip any cool metallic gray helmet pixel just in case
        if (sb > sr + 6 && sr < 170) continue;
        const di = (y * W + x) * 4;
        felizOut[di] = sr;
        felizOut[di + 1] = sg;
        felizOut[di + 2] = sb;
        felizOut[di + 3] = 255;
      }
    }
    await toFullColorLosslessWebp(felizOut, W, H, felizPath);
    console.log('✓ Soren portraits rebuilt 100% helmetless (soren_sem_elmo, soren_solene, soren_feliz)');
  }

  // 3. Keepsakes & Card Motifs (keepsakes_all_grid 4x4 -> 600x400 full-color lossless WebP)
  const keepsakeEntry = byKey.get('keepsakes_all_grid');
  const keepsakeSrc = resolveGeneratedFile(entryFile(keepsakeEntry, 'keepsakes_all_grid'), { required: true });
  const defaultKeepsakeSlots = [
    'gift_1', 'gift_2', 'gift_3', 'gift_4',
    'gift_5', 'gift_6', 'gift_7', 'photo_1',
    'photo_2', 'photo_3', 'photo_4', 'photo_5',
    'photo_6', 'photo_7',
    { name: 'card_crest', w: 160, h: 96, fit: 'contain', floodBeforeResample: true, floodBg: { mode: 'auto' }, outlineCleanup: true },
    { name: 'card_filigree', w: 160, h: 48, fit: 'contain', floodBeforeResample: true, floodBg: { mode: 'auto' }, outlineCleanup: true },
  ];
  const keepsakeSlots = (keepsakeEntry?.slots || defaultKeepsakeSlots).map((slot) => {
    const name = typeof slot === 'string' ? slot : slot?.name;
    if (name === 'card_filigree') {
      return {
        ...(typeof slot === 'object' ? slot : { name }),
        enclosedHoleCleanup: {
          minArea: 4,
          maxOutlineThick: 0,
          isDarkFn: (r, g, b) => (r - 24) ** 2 + (g - 20) ** 2 + (b - 37) ** 2 < 900,
        },
      };
    }
    return slot;
  });
  await sliceGridFullColor(
    keepsakeSrc,
    keepsakeEntry?.cols || 4,
    keepsakeEntry?.rows || 4,
    keepsakeSlots,
    'public/assets/keepsakes',
    600,
    400,
    { nativeCrop: true, pixelize2x: { colours: 96, anchorStrength: 0.14 } },
  );

  // 4. Bosses & Title Desk Sheet (bosses_and_title_grid 3x3)
  const bossEntry = byKey.get('bosses_and_title_grid');
  const bossSrc = resolveGeneratedFile(entryFile(bossEntry, 'bosses_and_title_grid'), { required: true });
  const defaultBossSlots = [
    'boss_twilight_owl',
    'boss_quorum_tide',
    'boss_lotr_council',
    'boss_verona_tragedy',
    'boss_molly_gifts',
    null,
    null,
    null,
    null,
  ];
  const rawBossSlots = bossEntry?.slots || defaultBossSlots;
  const bossSlots = rawBossSlots.map((slot, idx) => {
    const name = typeof slot === 'string' ? slot : slot?.name;
    if (!name) return null;
    if (name === 'boss_lotr_council') {
      return {
        ...(typeof slot === 'object' ? slot : { name }),
        enclosedHoleCleanup: { minArea: 25, maxOutlineThick: 2 },
        exteriorHaloCleanup: { minArea: 150, maxOutlineThick: 2, isDarkFn: isDarkCrystalHalo, requireExteriorTouch: true },
      };
    }
    if (idx < 5 || name.startsWith('boss_')) return slot;
    return null;
  });
  await sliceGridFullColor(
    bossSrc,
    bossEntry?.cols || 3,
    bossEntry?.rows || 3,
    bossSlots,
    'public/assets/sprites',
    256,
    256,
    {
      binaryAlpha: true,
      floodBeforeResample: true,
      floodBg: { mode: 'auto' },
      outlineCleanup: true,
      restoreOutline: true,
    },
  );

  // Override boss_twilight_owl.webp with clean PixelLab 16-bit 128x128 master (zero dithering noise, readable lute)
  const cleanTwilightBossPath = 'assets-raw/pixellab/boss_twilight_owl_clean.png';
  if (fs.existsSync(cleanTwilightBossPath)) {
    const { data: tbData, info: tbInfo } = await sharp(cleanTwilightBossPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const snappedBoss = resampleNearestCenter(tbData, tbInfo.width, tbInfo.height, 256, 256, { fit: 'contain' });
    cleanExteriorOutline(snappedBoss, 256, 256, { restoreOutline: false });
    await toFullColorLosslessWebp(snappedBoss, 256, 256, 'public/assets/sprites/boss_twilight_owl.webp', {
      binaryAlpha: true,
    });
    console.log('✓ boss_twilight_owl.webp rebuilt from clean PixelLab 16-bit master (256x256)');
  }

  // Assemble remaining 4 cells (5..8) of bosses_and_title_grid into public/assets/sprites/title_desk_sheet.webp (512x512, 2x2 of 256x256 HD)
  const bossMeta = await sharp(bossSrc).metadata();
  const bCols = bossEntry?.cols || 3;
  const bRows = bossEntry?.rows || 3;
  const bCellW = Math.floor(bossMeta.width / bCols);
  const bCellH = Math.floor(bossMeta.height / bRows);
  const bTrimX = Math.floor(bCellW * 0.03);
  const bTrimY = Math.floor(bCellH * 0.03);
  const titleSheetW = 512;
  const titleSheetH = 512;
  const titleSheetBuf = new Uint8Array(titleSheetW * titleSheetH * 4);
  const titleFrames = [];

  for (let i = 0; i < 4; i++) {
    const cellIdx = 5 + i;
    const r = Math.floor(cellIdx / bCols);
    const c = cellIdx % bCols;
    if (r >= bRows) break;

    let snapped;
    const sorenTitleNoHelmPath = 'assets-raw/pixellab/soren/soren_perched_front_nohelm.png';
    if (i === 3 && fs.existsSync(sorenTitleNoHelmPath)) {
      // Cell 3 (Soren perched on branch): use 100% helmetless PixelLab 128x128 master upscaled 2x nearest-neighbor
      const { data: sData, info: sInfo } = await sharp(sorenTitleNoHelmPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      snapped = resampleNearestCenter(sData, sInfo.width, sInfo.height, 256, 256, { fit: 'contain' });
      cleanExteriorOutline(snapped, 256, 256, { restoreOutline: false });
    } else {
      const { data, info } = await sharp(bossSrc)
        .extract({
          left: c * bCellW + bTrimX,
          top: r * bCellH + bTrimY,
          width: bCellW - bTrimX * 2,
          height: bCellH - bTrimY * 2,
        })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const bgMode = detectCornerBgMode(data, info.width, info.height);
      if (bgMode === 'green') removeExteriorBgFloodFill(data, info.width, info.height, isChromaGreen, true);
      else if (bgMode === 'navy') {
        // Tighten navy threshold on Molly (i === 2) so flood-fill never leaks into her black belly/tail fur
        const navyPred =
          i === 2
            ? (r, g, b) => (r - 24) ** 2 + (g - 20) ** 2 + (b - 37) ** 2 < 80
            : isDarkNavyBg;
        removeExteriorBgFloodFill(data, info.width, info.height, navyPred, false);
      }

      snapped = resampleNearestCenter(data, info.width, info.height, 256, 256, { fit: 'contain' });
      cleanExteriorOutline(snapped, 256, 256, { restoreOutline: bgMode === 'navy' });
    }

    const destX = (i % 2) * 256;
    const destY = Math.floor(i / 2) * 256;
    blitDirectFrame(titleSheetBuf, titleSheetW, destX, destY, snapped, 256, 256);
    titleFrames.push({ x: destX, y: destY, w: 256, h: 256 });
  }

  await toFullColorLosslessWebp(titleSheetBuf, titleSheetW, titleSheetH, 'public/assets/sprites/title_desk_sheet.webp', {
    binaryAlpha: true,
  });
  fs.mkdirSync('src/generated', { recursive: true });
  fs.writeFileSync(
    'src/generated/title_desk_sheet.json',
    JSON.stringify({ width: titleSheetW, height: titleSheetH, frames: titleFrames }, null, 2),
  );

  // 5. Nathália 4-Dir & Overworld Sprites 1, 2, 3 & Scene Props (+ Soren fallback from bosses_and_title_grid)
  await buildCharactersAtlasFromManifest(
    rawManifest,
    byKey.get('nathalia_4dir_sheet'),
    byKey.get('overworld_sprites_1'),
    byKey.get('overworld_sprites_2'),
    byKey.get('overworld_sprites_3'),
    byKey.get('scene_props_sheet'),
    byKey.get('bosses_and_title_grid'),
  );

  // 6. Optional M2 modules (e.g. tileset-builder.mjs consuming tileset_pixel_sheet)
  const tilesetEntry = byKey.get('tileset_pixel_sheet');
  const tilesetPath = tilesetEntry
    ? resolveGeneratedFile(entryFile(tilesetEntry, 'tileset_pixel_sheet'), { required: true })
    : resolveGeneratedFile('tileset_pixel_sheet', { required: false });

  await runOptionalM2Modules({
    genDir: GEN_DIR,
    manifest: rawManifest,
    tilesetPath,
    resolveGeneratedFile,
    toIndexedWebp,
    resampleNearestCenter,
    anchorToEndesga32,
    removeExteriorBgFloodFill,
    cleanExteriorOutline,
  });
}

export async function pixelizeCell2x(rawData, w, h, { colours = 64, anchorStrength = 0.16, isPortrait = false } = {}) {
  const halfW = Math.max(1, Math.floor(w / 2));
  const halfH = Math.max(1, Math.floor(h / 2));
  const down = resampleNearestCenter(rawData, w, h, halfW, halfH, { fit: 'cover' });

  if (isPortrait) {
    // Normalize exterior dark/slate/navy border to pure #181425 so all 48 portraits match seamlessly
    const isNearDarkBorder = (r, g, b) =>
      (r < 56 && g < 48 && b < 76) ||
      (r < 62 && g < 62 && b < 66 && Math.max(r, g, b) - Math.min(r, g, b) < 16);
    const visited = new Uint8Array(halfW * halfH);
    const queue = new Int32Array(halfW * halfH);
    let head = 0;
    let tail = 0;
    const tryPush = (x, y) => {
      const idx = y * halfW + x;
      if (visited[idx]) return;
      const p = idx * 4;
      if (isNearDarkBorder(down[p], down[p + 1], down[p + 2])) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };
    for (let x = 0; x < halfW; x++) {
      tryPush(x, 0);
      tryPush(x, halfH - 1);
    }
    for (let y = 0; y < halfH; y++) {
      tryPush(0, y);
      tryPush(halfW - 1, y);
    }
    while (head < tail) {
      const idx = queue[head++];
      const x = idx % halfW;
      const y = (idx - x) / halfW;
      const p = idx * 4;
      down[p] = OUTLINE_RGB[0];
      down[p + 1] = OUTLINE_RGB[1];
      down[p + 2] = OUTLINE_RGB[2];
      down[p + 3] = 255;
      if (x > 0) tryPush(x - 1, y);
      if (x + 1 < halfW) tryPush(x + 1, y);
      if (y > 0) tryPush(x, y - 1);
      if (y + 1 < halfH) tryPush(x, y + 1);
    }
    for (let y = 0; y < halfH; y++) {
      for (let x = 0; x < halfW; x++) {
        if (x < 3 || y < 3 || x >= halfW - 3 || y >= halfH - 3) {
          const p = (y * halfW + x) * 4;
          down[p] = OUTLINE_RGB[0];
          down[p + 1] = OUTLINE_RGB[1];
          down[p + 2] = OUTLINE_RGB[2];
          down[p + 3] = 255;
        }
      }
    }
  }

  anchorToEndesga32(down, halfW, halfH, { strength: anchorStrength, snapDist: 18 });
  const qPng = await sharp(Buffer.from(down), { raw: { width: halfW, height: halfH, channels: 4 } })
    .png({ palette: true, colours, dither: 0, compressionLevel: 9 })
    .toBuffer();
  const { data: qRaw } = await sharp(qPng).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(halfH - 1, y >> 1);
    for (let x = 0; x < w; x++) {
      const sx = Math.min(halfW - 1, x >> 1);
      const si = (sy * halfW + sx) * 4;
      const di = (y * w + x) * 4;
      out[di] = qRaw[si];
      out[di + 1] = qRaw[si + 1];
      out[di + 2] = qRaw[si + 2];
      out[di + 3] = 255;
    }
  }
  return out;
}

async function main() {
  const hasManifest = fs.existsSync(MANIFEST_PATH);
  if (STRICT_MODE && !hasManifest) {
    throw new Error(`--strict passed, but ${MANIFEST_PATH} does not exist!`);
  }

  if (hasManifest) {
    console.log(`Building assets from Nano Banana manifest (${MANIFEST_PATH})...`);
    await buildFromManifest();
  } else {
    console.log('Nano Banana manifest not found yet — running pixel-grid legacy fallback from assets-raw/generated/*.jpg...');
    await buildLegacyFromJpg();
  }
}

if (path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
