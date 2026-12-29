import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUTLINE = [24, 20, 37]; // #181425
const WING_DARK = [115, 62, 57]; // #733e39
const WING_MID = [184, 111, 80]; // #b86f50
const WING_BUFF = [228, 166, 114]; // #e4a672
const WING_CREAM = [234, 212, 170]; // #ead4aa
const WING_WHITE = [255, 255, 255]; // #ffffff
const TALON_GOLD = [254, 174, 52]; // #feae34

function recolorBarnOwlFeather(r, g, b) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum < 42) return OUTLINE;
  if (lum < 78) return WING_DARK;
  if (lum < 112) return WING_MID;
  if (lum < 148) return WING_BUFF;
  if (lum < 182) return WING_CREAM;
  return WING_WHITE;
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
  const px = (x, y, col) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    buf[i] = col[0];
    buf[i + 1] = col[1];
    buf[i + 2] = col[2];
    buf[i + 3] = 255;
  };
  for (const tx of [cx - 4, cx + 2]) {
    px(tx, baseY, TALON_GOLD);
    px(tx + 1, baseY, WING_BUFF);
    px(tx, baseY + 1, OUTLINE);
    px(tx + 1, baseY + 1, OUTLINE);
    px(tx - 1, baseY, OUTLINE);
    px(tx + 2, baseY, OUTLINE);
  }
}

function warpWingAndTail(wingSrc, tailSrc, { slope, scaleX, bodyDy }) {
  const W = 64, H = 64;
  const out = new Uint8Array(W * H * 4);
  const leftHinge = 21;
  const rightHinge = 42;

  // Tail first (subtle vertical follow-through)
  const tailShiftY = Math.round(bodyDy * 0.5) + (slope > 0.5 ? -2 : 0);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const si = (y * W + x) * 4;
      if (tailSrc[si + 3] === 0) continue;
      const ty = y + tailShiftY;
      if (ty < 0 || ty >= H) continue;
      const di = (ty * W + x) * 4;
      out[di] = tailSrc[si];
      out[di + 1] = tailSrc[si + 1];
      out[di + 2] = tailSrc[si + 2];
      out[di + 3] = 255;
    }
  }

  // Inverse warp left & right feathered wings from shoulder hinges
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // Left wing (x <= leftHinge)
      if (x <= leftHinge + 2) {
        const dx = leftHinge - x;
        const sx = Math.round(leftHinge - dx / scaleX);
        const dy = Math.round(slope * dx + 0.014 * slope * dx * dx);
        const sy = y - dy;
        if (sx >= 0 && sx <= leftHinge + 1 && sy >= 0 && sy < H) {
          const si = (sy * W + sx) * 4;
          if (wingSrc[si + 3] > 0) {
            const di = (y * W + x) * 4;
            out[di] = wingSrc[si];
            out[di + 1] = wingSrc[si + 1];
            out[di + 2] = wingSrc[si + 2];
            out[di + 3] = 255;
          }
        }
      }
      // Right wing (x >= rightHinge)
      if (x >= rightHinge - 2) {
        const dx = x - rightHinge;
        const sx = Math.round(rightHinge + dx / scaleX);
        const dy = Math.round(slope * dx + 0.014 * slope * dx * dx);
        const sy = y - dy;
        if (sx >= rightHinge - 1 && sx < W && sy >= 0 && sy < H) {
          const si = (sy * W + sx) * 4;
          if (wingSrc[si + 3] > 0) {
            const di = (y * W + x) * 4;
            out[di] = wingSrc[si];
            out[di + 1] = wingSrc[si + 1];
            out[di + 2] = wingSrc[si + 2];
            out[di + 3] = 255;
          }
        }
      }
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
}) {
  const ow3Path = path.join(genDir, 'overworld_sprites_3.png');
  const bossPath = path.join(genDir, 'bosses_and_title_grid.png');
  if (!fs.existsSync(ow3Path) || !fs.existsSync(bossPath)) {
    return null;
  }

  // 1. Extract feathered wings + tail from bico_metal cell [9] (col 1, row 2 -> left:64, top:128, 64x64)
  const { data: bicoRaw } = await sharp(ow3Path)
    .extract({ left: 64, top: 128, width: 64, height: 64 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bicoBuf = new Uint8Array(bicoRaw);
  const isChroma = (r, g, b) => g > 95 && g > r * 1.22 && g > b * 1.22;
  removeExteriorBgFloodFill(bicoBuf, 64, 64, isChroma, true);

  const wingSrc = new Uint8Array(64 * 64 * 4);
  const tailSrc = new Uint8Array(64 * 64 * 4);

  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const i = (y * 64 + x) * 4;
      if (bicoBuf[i + 3] < 128) continue;
      // Erase Bico de Metal horned head, ear-tuft tips & dark torso center
      if (x >= 18 && x <= 45 && y >= 8 && y <= 40) continue;
      if (y >= 41 && x <= 26) continue;

      const col = recolorBarnOwlFeather(bicoBuf[i], bicoBuf[i + 1], bicoBuf[i + 2]);
      const target = y >= 41 && x >= 27 && x <= 41 ? tailSrc : wingSrc;
      target[i] = col[0];
      target[i + 1] = col[1];
      target[i + 2] = col[2];
      target[i + 3] = 255;
    }
  }

  // 2. Extract real Soren head + Guardian helmet + heart face + cream chest from bosses_and_title_grid cell [8]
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
  // Top 74% keeps helmet + heart facial disc + upper cream chest, stripping the wooden branch cleanly
  const cropH = Math.max(16, Math.floor((sb.maxY - sb.minY + 1) * 0.74));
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

  // 3. Compose 4 animated wing-flap frames in 64x64 space
  const poses = [
    { slope: -0.04, scaleX: 1.0, bodyDy: 0 }, // Frame 0: High V-upstroke
    { slope: 0.42, scaleX: 1.03, bodyDy: 1 }, // Frame 1: Wide glide
    { slope: 0.88, scaleX: 0.88, bodyDy: -2 }, // Frame 2: Powerful downstroke
    { slope: 0.26, scaleX: 0.96, bodyDy: -1 }, // Frame 3: Recovery upstroke
  ];

  const raw64Frames = poses.map((pose) => {
    const f = warpWingAndTail(wingSrc, tailSrc, pose);
    blitBuf(f, 64, 64, sorenBody, 24, 27, 21, 16 + pose.bodyDy);
    cleanExteriorOutline(f, 64, 64, { restoreOutline: true });
    anchorToEndesga32(f, 64, 64, { strength: 0.45 });
    return f;
  });

  // 4. Patch raw cells [7] (soren_fly_a -> frame 0) and [8] (soren_fly_b -> frame 2) in overworld_sprites_3.png
  const makeChromaCellPng = async (frameBuf) => {
    const cBuf = new Uint8Array(64 * 64 * 4);
    for (let i = 0; i < frameBuf.length; i += 4) {
      if (frameBuf[i + 3] < 128) {
        cBuf[i] = 0;
        cBuf[i + 1] = 255;
        cBuf[i + 2] = 0;
        cBuf[i + 3] = 255;
      } else {
        cBuf[i] = frameBuf[i];
        cBuf[i + 1] = frameBuf[i + 1];
        cBuf[i + 2] = frameBuf[i + 2];
        cBuf[i + 3] = 255;
      }
    }
    return sharp(Buffer.from(cBuf), { raw: { width: 64, height: 64, channels: 4 } }).png().toBuffer();
  };

  const cell7Png = await makeChromaCellPng(raw64Frames[0]);
  const cell8Png = await makeChromaCellPng(raw64Frames[2]);
  const patchedSheet = await sharp(ow3Path)
    .ensureAlpha()
    .composite([
      { input: cell7Png, left: 192, top: 64 },
      { input: cell8Png, left: 0, top: 128 },
    ])
    .png()
    .toBuffer();
  fs.writeFileSync(ow3Path, patchedSheet);

  // 5. Compute common opaque bounding box across all 4 frames so body stays pixel-locked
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

  const targetW = 44;
  const targetH = 36;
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
    const inner = resampleNearestCenter(cropped, commonW, commonH, targetW - 2, targetH - 2, { fit: 'contain' });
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
    cleanExteriorOutline(padded, targetW, targetH, { restoreOutline: true });
    anchorToEndesga32(padded, targetW, targetH, { strength: 0.45 });
    return padded;
  });

  return { key: 'soren_fly', w: targetW, h: targetH, frames: outFrames };
}
