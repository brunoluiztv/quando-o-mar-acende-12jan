import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { snapBufferToEndesga32 } from './pixellab-importer.mjs';

const OUTLINE = [24, 20, 37]; // #181425
const WING_TAWNY = [184, 111, 80]; // #b86f50
const WING_BUFF = [228, 166, 114]; // #e4a672
const WING_CREAM = [234, 212, 170]; // #ead4aa
const WING_WHITE = [255, 255, 255]; // #ffffff
const TALON_GOLD = [254, 174, 52]; // #feae34

function setPx(buf, w, h, x, y, col) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= w || yi >= h) return;
  const i = (yi * w + xi) * 4;
  buf[i] = col[0];
  buf[i + 1] = col[1];
  buf[i + 2] = col[2];
  buf[i + 3] = 255;
}

function drawLine(buf, w, h, x0, y0, x1, y1, col, thick = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  const r = Math.floor((thick - 1) / 2);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        setPx(buf, w, h, cx + dx, cy + dy, col);
      }
    }
  }
}

function getBounds(buf, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[(y * w + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY };
}

function blitBuf(dst, dw, dh, src, sw, sh, ox, oy) {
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

function seal1pxOutline(buf, w, h) {
  const snap = new Uint8Array(buf);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4;
      if (snap[p + 3] > 0) continue;
      const hasOpaqueNeighbor =
        (x > 0 && snap[(y * w + (x - 1)) * 4 + 3] > 0) ||
        (x + 1 < w && snap[(y * w + (x + 1)) * 4 + 3] > 0) ||
        (y > 0 && snap[((y - 1) * w + x) * 4 + 3] > 0) ||
        (y + 1 < h && snap[((y + 1) * w + x) * 4 + 3] > 0);
      if (hasOpaqueNeighbor) {
        buf[p] = OUTLINE[0];
        buf[p + 1] = OUTLINE[1];
        buf[p + 2] = OUTLINE[2];
        buf[p + 3] = 255;
      }
    }
  }
}

function drawTalons(buf, w, h, cx, baseY) {
  for (const tx of [cx - 4, cx + 2]) {
    setPx(buf, w, h, tx, baseY, TALON_GOLD);
    setPx(buf, w, h, tx + 1, baseY, WING_BUFF);
    setPx(buf, w, h, tx, baseY + 1, OUTLINE);
    setPx(buf, w, h, tx + 1, baseY + 1, OUTLINE);
    setPx(buf, w, h, tx - 1, baseY, OUTLINE);
    setPx(buf, w, h, tx + 2, baseY, OUTLINE);
  }
}

/**
 * Draw Barn Owl (Tyto alba) symmetrical feathered wings & compact cream/buff tail fan
 * anchored 4px deep inside the shoulder joints so there is ZERO gap between wings and body.
 */
function paintBarnOwlWingsAndTail({ tipDy, bow, spreadX, bodyDy }) {
  const W = 64;
  const H = 64;
  const out = new Uint8Array(W * H * 4);
  const cy = 27 + bodyDy;

  // 1. Compact cream & golden-buff Barn Owl tail fan (tucked neatly behind legs, zero dark lump)
  const tailY = cy + 9;
  drawLine(out, W, H, 28, tailY, 27, tailY + 6, WING_CREAM, 2);
  drawLine(out, W, H, 31, tailY, 31, tailY + 7, WING_WHITE, 3);
  drawLine(out, W, H, 35, tailY, 36, tailY + 6, WING_CREAM, 2);
  setPx(out, W, H, 27, tailY + 6, WING_BUFF);
  setPx(out, W, H, 31, tailY + 7, WING_BUFF);
  setPx(out, W, H, 36, tailY + 6, WING_BUFF);

  // 2. Symmetrical Barn Owl wings anchored deep inside torso (x=25 on left, x=38 on right)
  const paintWing = (dir) => {
    const rootX = dir < 0 ? 25 : 38;
    const tipX = dir < 0 ? Math.round(25 - spreadX) : Math.round(38 + spreadX);
    const rootY = cy - 2;
    const tipY = rootY + tipDy;

    // 5 fanned primary/secondary feathers from shoulder root to scalloped trailing edge
    const steps = Math.max(Math.abs(tipX - rootX), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = Math.round(rootX + (tipX - rootX) * t);
      const arch = Math.sin(t * Math.PI) * bow;
      const topY = Math.round(rootY + (tipY - rootY) * t - arch);
      // Wing chord narrows smoothly toward primary tip with gentle feather scallops
      const scallop = s % 4 === 0 ? 1 : 0;
      const chord = Math.max(3, Math.round(13 * (1 - 0.62 * t * t)) + scallop);

      for (let dy = 0; dy < chord; dy++) {
        const y = topY + dy;
        let col = WING_WHITE;
        if (dy <= 1) {
          col = t < 0.72 ? WING_BUFF : WING_TAWNY; // golden-buff leading edge coverts
        } else if (dy <= 3) {
          col = (s + dy) % 3 === 0 ? WING_BUFF : WING_CREAM;
        } else if (dy >= chord - 2) {
          col = s % 3 === 0 ? WING_BUFF : WING_CREAM;
        }
        setPx(out, W, H, x, y, col);
      }
    }

    // Distinct slotted primary wingtip feathers (classic Barn Owl silhouette)
    const f1x = tipX + dir * 2;
    const f2x = tipX + dir * 1;
    drawLine(out, W, H, tipX, tipY + 1, f1x, tipY - 1, WING_CREAM, 1);
    drawLine(out, W, H, tipX, tipY + 3, f2x, tipY + 2, WING_WHITE, 1);
    setPx(out, W, H, f1x, tipY - 1, WING_TAWNY);
    setPx(out, W, H, f2x, tipY + 2, WING_BUFF);
  };

  paintWing(-1);
  paintWing(1);
  return out;
}

/**
 * Verify wing-to-torso connectivity: ensures at least 90% of opaque pixels belong to
 * a single 4-connected component (no detached floating wing!).
 */
function assertConnectedOwl(buf, w, h, frameIdx) {
  const visited = new Uint8Array(w * h);
  let totalOpaque = 0;
  let largestComp = 0;
  for (let i = 0; i < w * h; i++) {
    if (buf[i * 4 + 3] > 0) totalOpaque++;
  }
  const queue = new Int32Array(w * h);
  for (let sy = 0; sy < h; sy++) {
    for (let sx = 0; sx < w; sx++) {
      const start = sy * w + sx;
      if (visited[start] || buf[start * 4 + 3] === 0) continue;
      let head = 0, tail = 0;
      visited[start] = 1;
      queue[tail++] = start;
      while (head < tail) {
        const idx = queue[head++];
        const cx = idx % w;
        const cy = (idx - cx) / w;
        for (const [nx, ny] of [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const ni = ny * w + nx;
          if (!visited[ni] && buf[ni * 4 + 3] > 0) {
            visited[ni] = 1;
            queue[tail++] = ni;
          }
        }
      }
      if (tail > largestComp) largestComp = tail;
    }
  }
  if (totalOpaque > 0 && largestComp / totalOpaque < 0.96) {
    throw new Error(`soren_fly frame ${frameIdx} has detached wing pixels (${largestComp}/${totalOpaque})`);
  }
}

export function scale2xBuf(src, w, h) {
  const outW = w * 2;
  const outH = h * 2;
  const out = new Uint8Array(outW * outH * 4);
  const eq = (ax, ay, bx, by) => {
    const cx = Math.max(0, Math.min(w - 1, ax));
    const cy = Math.max(0, Math.min(h - 1, ay));
    const dx = Math.max(0, Math.min(w - 1, bx));
    const dy = Math.max(0, Math.min(h - 1, by));
    const i1 = (cy * w + cx) * 4;
    const i2 = (dy * w + dx) * 4;
    return src[i1] === src[i2] && src[i1 + 1] === src[i2 + 1] && src[i1 + 2] === src[i2 + 2] && src[i1 + 3] === src[i2 + 3];
  };
  const put = (dx, dy, sx, sy) => {
    const cx = Math.max(0, Math.min(w - 1, sx));
    const cy = Math.max(0, Math.min(h - 1, sy));
    const si = (cy * w + cx) * 4;
    const di = (dy * outW + dx) * 4;
    out[di] = src[si];
    out[di + 1] = src[si + 1];
    out[di + 2] = src[si + 2];
    out[di + 3] = src[si + 3];
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const B = [x, y - 1];
      const D = [x - 1, y];
      const F = [x + 1, y];
      const H = [x, y + 1];
      const diffBH = !eq(B[0], B[1], H[0], H[1]);
      const diffDF = !eq(D[0], D[1], F[0], F[1]);
      const p0 = (diffBH && diffDF && eq(D[0], D[1], B[0], B[1])) ? D : [x, y];
      const p1 = (diffBH && diffDF && eq(B[0], B[1], F[0], F[1])) ? F : [x, y];
      const p2 = (diffBH && diffDF && eq(D[0], D[1], H[0], H[1])) ? D : [x, y];
      const p3 = (diffBH && diffDF && eq(H[0], H[1], F[0], F[1])) ? F : [x, y];
      put(x * 2, y * 2, p0[0], p0[1]);
      put(x * 2 + 1, y * 2, p1[0], p1[1]);
      put(x * 2, y * 2 + 1, p2[0], p2[1]);
      put(x * 2 + 1, y * 2 + 1, p3[0], p3[1]);
    }
  }
  return out;
}

/**
 * Animate 4 smooth wingbeat frames directly from a crisp 64x64 front-flying
 * Barn Owl sprite (soren_fly_down_base.png) by shearing ONLY the outer feathered
 * wing columns from the shoulder pivot while keeping the white heart facial disc
 * and dark eyes 100% razor-sharp and untouched across every frame.
 */
function animateFrontWingbeatFromSprite(base64, w, h, { slope, bodyDy }) {
  const out = new Uint8Array(w * h * 4);
  const cx = Math.floor(w / 2);
  const shoulderHalfW = 9; // Keep central 19px (head, heart face, eyes, chest, tail) pixel-locked!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4;
      if (base64[si + 3] < 128) continue;
      const dist = Math.max(0, Math.abs(x - cx) - shoulderHalfW);
      const wingDy = dist > 0 ? Math.round(dist * slope) : 0;
      const ty = y + bodyDy + wingDy;
      if (ty < 0 || ty >= h) continue;
      const di = (ty * w + x) * 4;
      out[di] = base64[si];
      out[di + 1] = base64[si + 1];
      out[di + 2] = base64[si + 2];
      out[di + 3] = 255;
    }
  }
  // Fill any 1px vertical step gaps created by wing shear
  const snap = new Uint8Array(out);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 0; x < w; x++) {
      if (Math.abs(x - cx) <= shoulderHalfW) continue;
      const i = (y * w + x) * 4;
      if (snap[i + 3] > 0) continue;
      const up = ((y - 1) * w + x) * 4;
      const dn = ((y + 1) * w + x) * 4;
      if (snap[up + 3] > 0 && snap[dn + 3] > 0) {
        out[i] = snap[up];
        out[i + 1] = snap[up + 1];
        out[i + 2] = snap[up + 2];
        out[i + 3] = 255;
      }
    }
  }
  seal1pxOutline(out, w, h);
  snapBufferToEndesga32(out);
  return out;
}

export async function buildSorenFlyRow({
  resampleNearestCenter,
  cleanExteriorOutline,
  atlasScale = 1,
  sorenDir = 'assets-raw/pixellab/soren',
}) {
  const flyDownPath = path.join(sorenDir, 'soren_fly_down_base.png');
  if (!fs.existsSync(flyDownPath)) {
    return null;
  }

  const { data: rawData, info } = await sharp(flyDownPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Center raw sprite on a 64x64 canvas with clean binary alpha & Endesga-32 snap
  const base64 = new Uint8Array(64 * 64 * 4);
  const ox = Math.floor((64 - info.width) / 2);
  const oy = Math.floor((64 - info.height) / 2);
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const si = (y * info.width + x) * 4;
      if (rawData[si + 3] < 128) continue;
      const tx = ox + x;
      const ty = oy + y;
      if (tx < 0 || ty < 0 || tx >= 64 || ty >= 64) continue;
      const di = (ty * 64 + tx) * 4;
      base64[di] = rawData[si];
      base64[di + 1] = rawData[si + 1];
      base64[di + 2] = rawData[si + 2];
      base64[di + 3] = 255;
    }
  }
  snapBufferToEndesga32(base64);

  // 4 smooth wingbeat poses (keeping the helmetless white heart face crisp!)
  const poses = [
    { slope: 0.0, bodyDy: 0 },   // Frame 0: High V-upstroke (native PixelLab pose)
    { slope: 0.28, bodyDy: 1 },  // Frame 1: Wide glide
    { slope: 0.62, bodyDy: -1 }, // Frame 2: Powerful downstroke
    { slope: 0.24, bodyDy: 0 },  // Frame 3: Recovery upstroke
  ];

  const raw64Frames = poses.map((pose, idx) => {
    const f = animateFrontWingbeatFromSprite(base64, 64, 64, pose);
    cleanExteriorOutline(f, 64, 64, { restoreOutline: true });
    assertConnectedOwl(f, 64, 64, idx);
    return f;
  });

  // Fit all 4 frames into a common bounding box inside 44x36 logical, then Scale2x -> 88x72
  let cMinX = 64, cMinY = 64, cMaxX = -1, cMaxY = -1;
  for (const f of raw64Frames) {
    const b = getBounds(f, 64, 64);
    if (b.minX < cMinX) cMinX = b.minX;
    if (b.minY < cMinY) cMinY = b.minY;
    if (b.maxX > cMaxX) cMaxX = b.maxX;
    if (b.maxY > cMaxY) cMaxY = b.maxY;
  }
  const commonW = cMaxX - cMinX + 1;
  const commonH = cMaxY - cMinY + 1;

  const baseW = 44;
  const baseH = 36;
  const outFrames = raw64Frames.map((f) => {
    const cropped = new Uint8Array(commonW * commonH * 4);
    for (let y = 0; y < commonH; y++) {
      for (let x = 0; x < commonW; x++) {
        const si = ((cMinY + y) * 64 + (cMinX + x)) * 4;
        const di = (y * commonW + x) * 4;
        cropped[di] = f[si];
        cropped[di + 1] = f[si + 1];
        cropped[di + 2] = f[si + 2];
        cropped[di + 3] = f[si + 3];
      }
    }
    const inner = resampleNearestCenter(cropped, commonW, commonH, baseW - 2, baseH - 2, { fit: 'contain' });
    const padded = new Uint8Array(baseW * baseH * 4);
    for (let y = 0; y < baseH - 2; y++) {
      for (let x = 0; x < baseW - 2; x++) {
        const si = (y * (baseW - 2) + x) * 4;
        const di = ((y + 1) * baseW + (x + 1)) * 4;
        padded[di] = inner[si];
        padded[di + 1] = inner[si + 1];
        padded[di + 2] = inner[si + 2];
        padded[di + 3] = inner[si + 3];
      }
    }
    cleanExteriorOutline(padded, baseW, baseH, { restoreOutline: true });
    snapBufferToEndesga32(padded);
    return atlasScale === 2 ? scale2xBuf(padded, baseW, baseH) : padded;
  });

  return { key: 'soren_fly', w: baseW * atlasScale, h: baseH * atlasScale, frames: outFrames };
}

/**
 * Dorsal views (helmetless Soren): remap stray yellow crown spot on the raw
 * dorsal PNGs into natural warm Barn Owl golden-buff/tawny feathers —
 * ZERO helmet and ZERO horizontal orange stripe.
 */
function recolorDorsalNaturalCrown(buf, w, h) {
  const b = getBounds(buf, w, h);
  if (b.maxX < b.minX) return;
  const bh = b.maxY - b.minY + 1;
  const y1 = b.minY + Math.floor(bh * 0.42);
  const isBrightYellow = (r, g, bb) => r > 210 && g > 160 && bb < 130;
  for (let y = b.minY; y <= y1; y++) {
    for (let x = b.minX; x <= b.maxX; x++) {
      const i = (y * w + x) * 4;
      if (buf[i + 3] === 0) continue;
      if (!isBrightYellow(buf[i], buf[i + 1], buf[i + 2])) continue;
      const lum = buf[i] * 0.3 + buf[i + 1] * 0.59 + buf[i + 2] * 0.11;
      const col = lum > 210 ? WING_CREAM : lum > 170 ? WING_BUFF : WING_TAWNY;
      buf[i] = col[0];
      buf[i + 1] = col[1];
      buf[i + 2] = col[2];
    }
  }
}

function flipHorizBuf(buf, w, h) {
  const out = new Uint8Array(w * h * 4);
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

function shiftVertBuf(buf, w, h, dy) {
  if (dy === 0) return new Uint8Array(buf);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ty = y + dy;
    if (ty < 0 || ty >= h) continue;
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4;
      const di = (ty * w + x) * 4;
      out[di] = buf[si];
      out[di + 1] = buf[si + 1];
      out[di + 2] = buf[si + 2];
      out[di + 3] = buf[si + 3];
    }
  }
  return out;
}

function cropOpaqueAndFit(rawBuf, sw, sh, targetW, targetH, resampleNearestCenter, cleanExteriorOutline) {
  const buf = new Uint8Array(rawBuf);
  for (let i = 0; i < buf.length; i += 4) {
    if (buf[i + 3] < 128) {
      buf[i] = 0; buf[i + 1] = 0; buf[i + 2] = 0; buf[i + 3] = 0;
    } else {
      buf[i + 3] = 255;
    }
  }
  const b = getBounds(buf, sw, sh);
  if (b.maxX < b.minX) return new Uint8Array(targetW * targetH * 4);
  const cw = b.maxX - b.minX + 1;
  const ch = b.maxY - b.minY + 1;
  const cropped = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((b.minY + y) * sw + (b.minX + x)) * 4;
      const di = (y * cw + x) * 4;
      cropped[di] = buf[si];
      cropped[di + 1] = buf[si + 1];
      cropped[di + 2] = buf[si + 2];
      cropped[di + 3] = buf[si + 3];
    }
  }
  const innerW = targetW - 2;
  const innerH = targetH - 2;
  const inner = resampleNearestCenter(cropped, cw, ch, innerW, innerH, { fit: 'contain' });
  const padded = new Uint8Array(targetW * targetH * 4);
  for (let y = 0; y < innerH; y++) {
    for (let x = 0; x < innerW; x++) {
      const si = (y * innerW + x) * 4;
      const di = ((y + 1) * targetW + (x + 1)) * 4;
      padded[di] = inner[si];
      padded[di + 1] = inner[si + 1];
      padded[di + 2] = inner[si + 2];
      padded[di + 3] = inner[si + 3];
    }
  }
  cleanExteriorOutline(padded, targetW, targetH, { restoreOutline: true });
  snapBufferToEndesga32(padded);
  return padded;
}

export async function buildSorenDirectionalRows(ctx) {
  const {
    resampleNearestCenter,
    cleanExteriorOutline,
    atlasScale = 2,
    sorenDir = 'assets-raw/pixellab/soren',
  } = ctx;

  const rows = [];
  const frontFly = await buildSorenFlyRow(ctx);
  if (frontFly) {
    rows.push(frontFly);
    rows.push({ ...frontFly, key: 'soren_fly_down' });
  }

  const loadRaw = async (fname) => {
    const fp = path.join(sorenDir, fname);
    if (!fs.existsSync(fp)) return null;
    return sharp(fp).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  };

  // 1. Dorsal soren_fly_up (88x72 at 2x HD) combining helmetless dorsal body + 4 wingbeat poses
  const flyUpRaw = await loadRaw('soren_fly_up_base.png');
  if (flyUpRaw) {
    const dorsalBody = cropOpaqueAndFit(
      flyUpRaw.data, flyUpRaw.info.width, flyUpRaw.info.height, 24, 27,
      resampleNearestCenter, cleanExteriorOutline,
    );
    recolorDorsalNaturalCrown(dorsalBody, 24, 27);
    const poses = [
      { tipDy: -10, bow: 3.5, spreadX: 21, bodyDy: 0 },
      { tipDy: -1, bow: 2.2, spreadX: 22, bodyDy: 1 },
      { tipDy: 10, bow: -2.0, spreadX: 18, bodyDy: -1 },
      { tipDy: 2, bow: 1.8, spreadX: 21, bodyDy: 0 },
    ];
    const upFrames = poses.map((pose, idx) => {
      const f = paintBarnOwlWingsAndTail(pose);
      blitBuf(f, 64, 64, dorsalBody, 24, 27, 20, 14 + pose.bodyDy);
      seal1pxOutline(f, 64, 64);
      cleanExteriorOutline(f, 64, 64, { restoreOutline: true });
      snapBufferToEndesga32(f);
      assertConnectedOwl(f, 64, 64, idx);
      const fitted = cropOpaqueAndFit(f, 64, 64, 44, 36, resampleNearestCenter, cleanExteriorOutline);
      return atlasScale === 2 ? scale2xBuf(fitted, 44, 36) : fitted;
    });
    rows.push({ key: 'soren_fly_up', w: 44 * atlasScale, h: 36 * atlasScale, frames: upFrames });
  }

  // 2. Lateral soren_fly_left & soren_fly_right (88x72 at 2x HD — preserved intact!)
  const flyLeftRaw = await loadRaw('soren_fly_left_base.png');
  if (flyLeftRaw) {
    const baseLeft = cropOpaqueAndFit(
      flyLeftRaw.data, flyLeftRaw.info.width, flyLeftRaw.info.height, 44, 36,
      resampleNearestCenter, cleanExteriorOutline,
    );
    const bobDys = [-1, 0, 1, 0];
    const leftFrames = bobDys.map((dy) => {
      const shifted = shiftVertBuf(baseLeft, 44, 36, dy);
      return atlasScale === 2 ? scale2xBuf(shifted, 44, 36) : shifted;
    });
    const rightFrames = leftFrames.map((f) => flipHorizBuf(f, 44 * atlasScale, 36 * atlasScale));
    rows.push({ key: 'soren_fly_right', w: 44 * atlasScale, h: 36 * atlasScale, frames: rightFrames });
    rows.push({ key: 'soren_fly_left', w: 44 * atlasScale, h: 36 * atlasScale, frames: leftFrames });
  }

  // 3. Perched soren_idle / soren_idle_down / soren_idle_up / soren_idle_right / soren_idle_left (72x72 at 2x HD, 100% helmetless)
  const makeIdleFrames = (raw, dorsal = false) => {
    const base = cropOpaqueAndFit(
      raw.data, raw.info.width, raw.info.height, 36, 36,
      resampleNearestCenter, cleanExteriorOutline,
    );
    if (dorsal) recolorDorsalNaturalCrown(base, 36, 36);
    return [0, 0, -1, 0].map((dy) => {
      const shifted = shiftVertBuf(base, 36, 36, dy);
      return atlasScale === 2 ? scale2xBuf(shifted, 36, 36) : shifted;
    });
  };

  const idleFrontRaw = await loadRaw('soren_perched_front_nohelm.png');
  if (idleFrontRaw) {
    const frontFrames = makeIdleFrames(idleFrontRaw, false);
    rows.push({ key: 'soren_idle', w: 36 * atlasScale, h: 36 * atlasScale, frames: frontFrames });
    rows.push({ key: 'soren_idle_down', w: 36 * atlasScale, h: 36 * atlasScale, frames: frontFrames });
  }

  const idleUpRaw = await loadRaw('soren_idle_up.png');
  if (idleUpRaw) {
    rows.push({ key: 'soren_idle_up', w: 36 * atlasScale, h: 36 * atlasScale, frames: makeIdleFrames(idleUpRaw, true) });
  }

  const idleRightRaw = (await loadRaw('soren_idle_right_nohelm.png')) || (await loadRaw('soren_idle_right.png'));
  if (idleRightRaw) {
    const rightFrames = makeIdleFrames(idleRightRaw);
    const leftFrames = rightFrames.map((f) => flipHorizBuf(f, 36 * atlasScale, 36 * atlasScale));
    rows.push({ key: 'soren_idle_right', w: 36 * atlasScale, h: 36 * atlasScale, frames: rightFrames });
    rows.push({ key: 'soren_idle_left', w: 36 * atlasScale, h: 36 * atlasScale, frames: leftFrames });
  }

  return rows;
}
