import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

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

export async function buildSorenFlyRow({
  genDir,
  resampleNearestCenter,
  removeExteriorBgFloodFill,
  cleanExteriorOutline,
  anchorToEndesga32,
  atlasScale = 1,
}) {
  const bossPath = path.join(genDir, 'bosses_and_title_grid.png');
  if (!fs.existsSync(bossPath)) {
    return null;
  }

  // 1. Extract real Soren head + Guardian helmet + heart facial disc + white breast from bosses_and_title_grid cell [8]
  const bossMeta = await sharp(bossPath).metadata();
  const cw = Math.floor(bossMeta.width / 3);
  const ch = Math.floor(bossMeta.height / 3);
  const trim = Math.floor(cw * 0.03);
  const { data: sorenRaw, info: sorenInfo } = await sharp(bossPath)
    .extract({
      left: 2 * cw + trim,
      top: 2 * ch + trim,
      width: cw - trim * 2,
      height: ch - trim * 2,
    })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const sorenBuf = new Uint8Array(sorenRaw);
  const isNavy = (r, g, b) => (r - 24) ** 2 + (g - 20) ** 2 + (b - 37) ** 2 < 480;
  removeExteriorBgFloodFill(sorenBuf, sorenInfo.width, sorenInfo.height, isNavy, false);

  const sb = getBounds(sorenBuf, sorenInfo.width, sorenInfo.height);
  const cropW = sb.maxX - sb.minX + 1;
  // Top 72% keeps helmet + heart facial disc + white/cream chest, stripping the wooden branch cleanly
  const cropH = Math.max(16, Math.floor((sb.maxY - sb.minY + 1) * 0.72));
  const bodyRaw = new Uint8Array(cropW * cropH * 4);
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      const si = ((sb.minY + y) * sorenInfo.width + (sb.minX + x)) * 4;
      const di = (y * cropW + x) * 4;
      bodyRaw[di] = sorenBuf[si];
      bodyRaw[di + 1] = sorenBuf[si + 1];
      bodyRaw[di + 2] = sorenBuf[si + 2];
      bodyRaw[di + 3] = sorenBuf[si + 3];
    }
  }

  const sorenBody = resampleNearestCenter(bodyRaw, cropW, cropH, 24, 27, { fit: 'contain' });
  cleanExteriorOutline(sorenBody, 24, 27, { restoreOutline: true });
  seal1pxOutline(sorenBody, 24, 27);
  drawTalons(sorenBody, 24, 27, 12, 25);

  // 2. Compose 4 animated Barn Owl flight frames in 64x64 space with ZERO wing-body gap
  const poses = [
    { tipDy: -10, bow: 3.5, spreadX: 21, bodyDy: 0 }, // Frame 0: High V-upstroke
    { tipDy: -1, bow: 2.2, spreadX: 22, bodyDy: 1 },  // Frame 1: Wide glide
    { tipDy: 10, bow: -2.0, spreadX: 18, bodyDy: -1 }, // Frame 2: Powerful downstroke
    { tipDy: 2, bow: 1.8, spreadX: 21, bodyDy: 0 },   // Frame 3: Recovery upstroke
  ];

  const raw64Frames = poses.map((pose, idx) => {
    const f = paintBarnOwlWingsAndTail(pose);
    // Blit Soren's head + chest cleanly centered at x=20..44 (overlapping wing roots at x=25 and x=38!)
    blitBuf(f, 64, 64, sorenBody, 24, 27, 20, 14 + pose.bodyDy);
    seal1pxOutline(f, 64, 64);
    cleanExteriorOutline(f, 64, 64, { restoreOutline: true });
    anchorToEndesga32(f, 64, 64, { strength: 0.35 });
    assertConnectedOwl(f, 64, 64, idx);
    return f;
  });

  // 3. Fit all 4 frames into a common 44x36 logical bounding box, then Scale2x if atlasScale === 2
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
    anchorToEndesga32(padded, baseW, baseH, { strength: 0.35 });
    return atlasScale === 2 ? scale2xBuf(padded, baseW, baseH) : padded;
  });

  return { key: 'soren_fly', w: baseW * atlasScale, h: baseH * atlasScale, frames: outFrames };
}
