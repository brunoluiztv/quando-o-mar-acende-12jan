import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUTLINE = [24, 20, 37]; // #181425
const JEANS_DARK = [38, 43, 68]; // #262b44
const JEANS_MID = [18, 78, 137]; // #124e89

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function cloneBuf(buf) {
  return new Uint8Array(buf);
}

function flipH(buf, w, h) {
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

function getOpaqueBounds(buf, w, h) {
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

function legMotionMetrics(frameA, frameB, w, h) {
  const startY = Math.floor(h * 0.64);
  let diffPixels = 0;
  let leftShiftA = 0, rightShiftA = 0;
  let leftShiftB = 0, rightShiftB = 0;
  const midX = Math.floor(w / 2);

  for (let y = startY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const oA = frameA[i + 3] > 0;
      const oB = frameB[i + 3] > 0;
      const colorDiff =
        Math.abs(frameA[i] - frameB[i]) +
        Math.abs(frameA[i + 1] - frameB[i + 1]) +
        Math.abs(frameA[i + 2] - frameB[i + 2]);
      if (oA !== oB || (oA && colorDiff > 36)) {
        diffPixels++;
      }
      if (oA) {
        if (x < midX) leftShiftA += y;
        else rightShiftA += y;
      }
      if (oB) {
        if (x < midX) leftShiftB += y;
        else rightShiftB += y;
      }
    }
  }

  return {
    diffPixels,
    asymmetry: Math.abs((leftShiftA - rightShiftA) - (leftShiftB - rightShiftB)),
  };
}

function sealOutline(buf, w, h) {
  const snap = new Uint8Array(buf);
  // Remove isolated 1px noise
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (snap[p + 3] === 0) continue;
      let n = 0;
      if (x > 0 && snap[(idx - 1) * 4 + 3] > 0) n++;
      if (x + 1 < w && snap[(idx + 1) * 4 + 3] > 0) n++;
      if (y > 0 && snap[(idx - w) * 4 + 3] > 0) n++;
      if (y + 1 < h && snap[(idx + w) * 4 + 3] > 0) n++;
      if (n === 0) {
        buf[p] = 0; buf[p + 1] = 0; buf[p + 2] = 0; buf[p + 3] = 0;
      }
    }
  }
  // Ensure 1px dark outline on outer foot/leg silhouette where missing
  const snap2 = new Uint8Array(buf);
  for (let y = Math.floor(h * 0.58); y < h; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (snap2[p + 3] > 0) continue;
      const touchLight = (nx, ny) => {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) return false;
        const np = (ny * w + nx) * 4;
        if (snap2[np + 3] === 0) return false;
        const lum = snap2[np] * 0.3 + snap2[np + 1] * 0.59 + snap2[np + 2] * 0.11;
        return lum > 55;
      };
      if (touchLight(x - 1, y) || touchLight(x + 1, y) || touchLight(x, y - 1) || touchLight(x, y + 1)) {
        buf[p] = OUTLINE[0];
        buf[p + 1] = OUTLINE[1];
        buf[p + 2] = OUTLINE[2];
        buf[p + 3] = 255;
      }
    }
  }
}

function setPx(buf, w, h, x, y, r, g, b) {
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const i = (y * w + x) * 4;
  buf[i] = r;
  buf[i + 1] = g;
  buf[i + 2] = b;
  buf[i + 3] = 255;
}

function synthesizeFrontBackWalk(base, w, h, isBack) {
  const { minX, minY, maxX, maxY } = getOpaqueBounds(base, w, h);
  if (maxX < minX) return [cloneBuf(base), cloneBuf(base), cloneBuf(base), cloneBuf(base)];

  const cx = Math.round((minX + maxX) / 2);
  const bodyH = maxY - minY + 1;
  const armY = minY + Math.round(bodyH * 0.44);
  const hipY = minY + Math.round(bodyH * 0.65);

  const makeContact = (stepSide) => {
    // stepSide = -1 (left leg raised/forward, right planted), +1 (right leg raised/forward, left planted)
    const out = new Uint8Array(w * h * 4);

    // 1. Copy upper body (above hipY) dropped +1px for natural stride bounce, with opposing arm swing
    for (let y = minY; y < hipY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        let dy = 1;
        if (y >= armY) {
          const isLeftArm = x <= cx - 5;
          const isRightArm = x >= cx + 5;
          if (isLeftArm) dy += stepSide === 1 ? 1 : -1;
          else if (isRightArm) dy += stepSide === -1 ? 1 : -1;
        }
        setPx(out, w, h, x, y + dy, base[si], base[si + 1], base[si + 2]);
      }
    }

    // 2. Copy legs (y >= hipY) with true alternating left/right stride
    for (let y = hipY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        const isLeftLeg = x < cx;
        const isStepping = (stepSide === -1 && isLeftLeg) || (stepSide === 1 && !isLeftLeg);

        let dx = 0;
        let dy = 0;
        if (isStepping) {
          dy = y >= hipY + 3 ? -2 : -1;
          dx = isLeftLeg ? -1 : 1;
          // Slightly brighten front-stepping knee/shoe to read forward depth
          const r = Math.min(255, base[si] + (isBack ? 0 : 10));
          const g = Math.min(255, base[si + 1] + (isBack ? 0 : 10));
          const b = Math.min(255, base[si + 2] + (isBack ? 0 : 10));
          setPx(out, w, h, x + dx, y + dy, r, g, b);
        } else {
          dy = y >= maxY - 1 ? 0 : 1;
          // Shade back/planted leg subtly darker for depth
          const r = Math.max(0, base[si] - 16);
          const g = Math.max(0, base[si + 1] - 16);
          const b = Math.max(0, base[si + 2] - 12);
          setPx(out, w, h, x, Math.min(h - 1, y + dy), r, g, b);
        }
      }
    }

    // Bridge hip seam so stepping leg never leaves a 1px transparent crack
    for (let x = cx - 4; x <= cx + 4; x++) {
      const idx = ((hipY + 1) * w + x) * 4;
      if (out[idx + 3] === 0 && base[(hipY * w + x) * 4 + 3] > 0) {
        setPx(out, w, h, x, hipY + 1, JEANS_MID[0], JEANS_MID[1], JEANS_MID[2]);
      }
    }

    sealOutline(out, w, h);
    return out;
  };

  const makePassing = (swayDir) => {
    const out = cloneBuf(base);
    // Subtle 1px passing hair/hem sway so frames 0 & 2 are alive too
    for (let y = armY; y < hipY; y++) {
      const edgeX = swayDir < 0 ? minX + 1 : maxX - 1;
      const si = (y * w + edgeX) * 4;
      if (base[si + 3] > 0) {
        setPx(out, w, h, edgeX + swayDir, y, base[si], base[si + 1], base[si + 2]);
      }
    }
    sealOutline(out, w, h);
    return out;
  };

  return [
    makePassing(-1),  // frame 0: passing_1
    makeContact(-1),  // frame 1: contact_L
    makePassing(1),   // frame 2: passing_2
    makeContact(1),   // frame 3: contact_R
  ];
}

function synthesizeSideWalkRight(base, w, h) {
  const { minX, minY, maxX, maxY } = getOpaqueBounds(base, w, h);
  if (maxX < minX) return [cloneBuf(base), cloneBuf(base), cloneBuf(base), cloneBuf(base)];

  const cx = Math.round((minX + maxX) / 2);
  const bodyH = maxY - minY + 1;
  const armY = minY + Math.round(bodyH * 0.44);
  const hipY = minY + Math.round(bodyH * 0.65);

  const makeScissor = (nearLegForward) => {
    const out = new Uint8Array(w * h * 4);

    // 1. Back leg (drawn first, darker jeans tone, scissored opposite to near leg)
    const backDir = nearLegForward ? -1 : 1;
    for (let y = hipY; y <= maxY; y++) {
      const t = (y - hipY) / Math.max(1, maxY - hipY);
      const shiftX = Math.round(backDir * (1 + t * 2.6));
      const shiftY = y >= maxY - 2 ? -1 : 0;
      for (let x = cx - 4; x <= cx + 4; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        const r = Math.max(OUTLINE[0], Math.round(base[si] * 0.68));
        const g = Math.max(OUTLINE[1], Math.round(base[si + 1] * 0.68));
        const b = Math.max(OUTLINE[2], Math.round(base[si + 2] * 0.78));
        setPx(out, w, h, x + shiftX, y + shiftY, r, g, b);
      }
    }

    // 2. Near leg (drawn on top, bright/base tone, scissored forward or back)
    const frontDir = nearLegForward ? 1 : -1;
    for (let y = hipY; y <= maxY; y++) {
      const t = (y - hipY) / Math.max(1, maxY - hipY);
      const shiftX = Math.round(frontDir * (1 + t * 2.8));
      const shiftY = nearLegForward && y >= maxY - 1 ? -1 : 0;
      for (let x = cx - 4; x <= cx + 4; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        setPx(out, w, h, x + shiftX, y + shiftY, base[si], base[si + 1], base[si + 2]);
      }
    }

    // 3. Upper body & head (+1px contact drop + opposing arm swing)
    for (let y = minY; y < hipY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        let dx = 0;
        if (y >= armY && Math.abs(x - cx) <= 4) {
          // Subtle opposing sleeve swing on chest/arm band
          const isHandZone = y >= armY + 3 && x >= cx;
          if (isHandZone) dx = nearLegForward ? -1 : 2;
        }
        setPx(out, w, h, x + dx, y + 1, base[si], base[si + 1], base[si + 2]);
      }
    }

    // Reinforce hip joint
    for (let x = cx - 3; x <= cx + 3; x++) {
      const i = (hipY * w + x) * 4;
      if (out[i + 3] === 0) {
        setPx(out, w, h, x, hipY, JEANS_DARK[0], JEANS_DARK[1], JEANS_DARK[2]);
      }
    }

    sealOutline(out, w, h);
    return out;
  };

  const passing1 = cloneBuf(base);
  const passing2 = cloneBuf(base);
  // Subtle 1px hair tail sway on passing2
  for (let y = minY + 6; y < armY; y++) {
    const si = (y * w + Math.max(0, minX + 1)) * 4;
    if (base[si + 3] > 0) setPx(passing2, w, h, minX, y, base[si], base[si + 1], base[si + 2]);
  }
  sealOutline(passing2, w, h);

  return [
    passing1,             // frame 0: passing_1
    makeScissor(true),    // frame 1: contact_L (near leg forward)
    passing2,             // frame 2: passing_2
    makeScissor(false),   // frame 3: contact_R (far leg forward, near leg back)
  ];
}

function makeIdleCycle(base, w, h, { blink = null, dir = 'down' } = {}) {
  const f0 = cloneBuf(base);
  const { minX, minY, maxX, maxY } = getOpaqueBounds(base, w, h);
  const f1 = cloneBuf(base);

  // Keep head, face, eyes, mouth, and choker 100% LOCKED across idle frames (no face/mouth pixel shift!)
  // Only subtle 1px hem/cuff micro-breath well below the chest (y ~ 68% body height)
  if (maxY > minY) {
    const breathY = minY + Math.round((maxY - minY) * 0.68);
    for (let x = minX + 3; x <= maxX - 3; x++) {
      const si = (breathY * w + x) * 4;
      const above = ((breathY - 1) * w + x) * 4;
      if (base[si + 3] > 0 && base[above + 3] > 0) {
        f1[si] = base[above];
        f1[si + 1] = base[above + 1];
        f1[si + 2] = base[above + 2];
      }
    }
  }

  let f2 = cloneBuf(f0);
  if (dir === 'down' && maxY > minY) {
    const eyeY0 = minY + Math.round((maxY - minY) * 0.24);
    const eyeY1 = minY + Math.round((maxY - minY) * 0.37);
    if (blink) {
      // Copy ONLY the eye band from blink frame so mouth/chin/hair/shoulders stay 100% pixel-locked!
      for (let y = eyeY0; y <= eyeY1; y++) {
        for (let x = minX + 3; x <= maxX - 3; x++) {
          const i = (y * w + x) * 4;
          if (blink[i + 3] > 0 && f2[i + 3] > 0) {
            f2[i] = blink[i];
            f2[i + 1] = blink[i + 1];
            f2[i + 2] = blink[i + 2];
          }
        }
      }
    } else {
      const eyeY = minY + Math.round((maxY - minY) * 0.31);
      for (let x = minX + 3; x <= maxX - 3; x++) {
        const i = (eyeY * w + x) * 4;
        if (f2[i + 3] === 0) continue;
        const lum = f2[i] * 0.3 + f2[i + 1] * 0.59 + f2[i + 2] * 0.11;
        if (lum < 65) {
          f2[i] = 194;
          f2[i + 1] = 133;
          f2[i + 2] = 105;
        }
      }
    }
  }

  return [f0, f1, f2, cloneBuf(f0)];
}

function synthesizeDanceDown(base, w, h) {
  const { minX, minY, maxX, maxY } = getOpaqueBounds(base, w, h);
  if (maxX < minX) return [cloneBuf(base), cloneBuf(base), cloneBuf(base), cloneBuf(base)];

  const cx = Math.round((minX + maxX) / 2);
  const bodyH = maxY - minY + 1;
  const armY = minY + Math.round(bodyH * 0.48);
  const hipY = minY + Math.round(bodyH * 0.67);

  const makePose = (swayX, bounceY, leftArmUp, rightArmUp) => {
    const out = new Uint8Array(w * h * 4);
    // Lower legs & feet with groove knee bounce / alternating step
    for (let y = hipY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        const isLeft = x < cx;
        let dx = Math.round(swayX * 0.5);
        let dy = bounceY;
        if (leftArmUp && !isLeft && y >= hipY + 3) dy -= 1;
        if (rightArmUp && isLeft && y >= hipY + 3) dy -= 1;
        setPx(out, w, h, x + dx, y + dy, base[si], base[si + 1], base[si + 2]);
      }
    }
    // Upper torso & head swaying cheerfully (keep crossbody bag intact below armY+5)
    for (let y = minY; y < hipY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const si = (y * w + x) * 4;
        if (base[si + 3] === 0) continue;
        const isArmBand = y >= armY && y <= armY + 5;
        const isLeftArm = isArmBand && x <= cx - 6;
        const isRightArm = isArmBand && x >= cx + 6;
        let dy = bounceY;
        let dx = swayX;
        if (isLeftArm && leftArmUp) {
          dy -= 3;
          dx -= 1;
        } else if (isRightArm && rightArmUp) {
          dy -= 3;
          dx += 1;
        } else if (isArmBand && (isLeftArm || isRightArm)) {
          dy -= 1;
        }
        setPx(out, w, h, x + dx, y + dy, base[si], base[si + 1], base[si + 2]);
      }
    }
    sealOutline(out, w, h);
    return out;
  };

  return [
    makePose(-1, 0, true, false),   // groove left arm up
    makePose(0, 1, true, true),     // beat drop both arms up
    makePose(1, 0, false, true),    // groove right arm up
    makePose(0, 1, false, false),   // beat bounce
  ];
}

/**
 * Nathália's palette has ZERO green (brown hair, tan skin, cream tank top,
 * brown leather crossbody bag, blue jeans, white sneakers, #181425 outline).
 * Any green-dominant pixel is dark/mid chroma-key bleed from the #00FF00 sheet.
 */
function scrubNathaliaGreenBleed(buf, w, h) {
  const snap = new Uint8Array(buf);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const i = idx * 4;
      if (snap[i + 3] === 0) continue;
      const r = snap[i], g = snap[i + 1], b = snap[i + 2];
      const isGreenDominant = g > r + 4 && g > b + 4;
      const isEndesgaDarkGreen =
        (r === 25 && g === 60 && b === 62) ||
        (r === 38 && g === 92 && b === 66) ||
        (r === 62 && g === 137 && b === 72) ||
        (r === 99 && g === 199 && b === 77);
      if (!isGreenDominant && !isEndesgaDarkGreen) continue;

      const nearTransparent =
        x === 0 || x === w - 1 || y === 0 || y === h - 1 ||
        snap[(idx - 1) * 4 + 3] === 0 ||
        snap[(idx + 1) * 4 + 3] === 0 ||
        snap[(idx - w) * 4 + 3] === 0 ||
        snap[(idx + w) * 4 + 3] === 0;

      if (nearTransparent || Math.max(r, b) < 95) {
        buf[i] = OUTLINE[0];
        buf[i + 1] = OUTLINE[1];
        buf[i + 2] = OUTLINE[2];
      } else {
        buf[i + 1] = Math.round((r + b) / 2);
      }
    }
  }
}

/**
 * Standardize both sneakers in the bottom shoe band (y >= maxY - 5) to crisp
 * white/cool-gray Endesga-32 sneakers (#ffffff / #c0cbdc / #8b9bb4) so no
 * raised foot appears tan/barefoot.
 */
function normalizeNathaliaSneakers(buf, w, h) {
  const { minX, maxX, maxY } = getOpaqueBounds(buf, w, h);
  if (maxX < minX || maxY < 10) return;
  const shoeTopY = Math.max(0, maxY - 5);
  for (let y = shoeTopY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const i = (y * w + x) * 4;
      if (buf[i + 3] === 0) continue;
      const r = buf[i], g = buf[i + 1], b = buf[i + 2];
      // Preserve dark #181425 outlines and blue jeans cuffs (b > r + 10)
      if (r < 50 && g < 50 && b < 70) continue;
      if (b > r + 12 && r < 140) continue;
      // Remap warm tan/beige/cream shoe pixels to crisp white sneaker ramp
      const isWarmOrOffWhite = (r >= 115 && r >= b + 8) || (r > 180 && g > 180 && b > 150);
      if (!isWarmOrOffWhite) continue;
      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      if (lum >= 188) {
        buf[i] = 255; buf[i + 1] = 255; buf[i + 2] = 255; // #ffffff
      } else if (lum >= 140) {
        buf[i] = 192; buf[i + 1] = 203; buf[i + 2] = 220; // #c0cbdc
      } else {
        buf[i] = 139; buf[i + 1] = 155; buf[i + 2] = 180; // #8b9bb4
      }
    }
  }
}

function cleanNathaliaFrame(buf, w, h) {
  scrubNathaliaGreenBleed(buf, w, h);
  normalizeNathaliaSneakers(buf, w, h);
  sealOutline(buf, w, h);
  return buf;
}

export async function buildNathaliaSprites(context) {
  const { nathPath, extractChibiCell } = context;

  const walkDownRaw = [];
  const walkUpRaw = [];
  const walkRightRaw = [];
  const walkLeftRaw = [];
  for (let c = 0; c < 4; c++) {
    walkDownRaw.push(cleanNathaliaFrame(await extractChibiCell(nathPath, 4, 4, c, 0, 40, 52), 40, 52));
    walkUpRaw.push(cleanNathaliaFrame(await extractChibiCell(nathPath, 4, 4, c, 1, 40, 52), 40, 52));
    walkRightRaw.push(cleanNathaliaFrame(await extractChibiCell(nathPath, 4, 4, c, 2, 40, 52), 40, 52));
    walkLeftRaw.push(cleanNathaliaFrame(await extractChibiCell(nathPath, 4, 4, c, 3, 40, 52), 40, 52));
  }

  // Row 1 (walk_up) col 0 in nathalia_4dir_sheet has the crossbody bag mirrored onto
  // her right hip while cols 1..3 correctly place it on her left hip (viewer's left).
  // Flipping col 0 keeps the bag 100% consistent across all back-view walk & idle frames.
  walkUpRaw[0] = cleanNathaliaFrame(flipH(walkUpRaw[0], 40, 52), 40, 52);

  // Derive neutral idles from each direction's level-footed frame and keep idle_down face/mouth 100% pixel-locked.
  const idleDownRaw = walkDownRaw[0];
  const idleUpRaw = walkUpRaw[1];
  const idleRightRaw = walkRightRaw[0];
  const idleLeftRaw = walkLeftRaw[0];

  const downMetrics = legMotionMetrics(walkDownRaw[1], walkDownRaw[3], 40, 52);
  const upMetrics = legMotionMetrics(walkUpRaw[1], walkUpRaw[3], 40, 52);
  const rightMetrics = legMotionMetrics(walkRightRaw[1], walkRightRaw[3], 40, 52);
  const leftMetrics = legMotionMetrics(walkLeftRaw[1], walkLeftRaw[3], 40, 52);

  const walkDown = (downMetrics.diffPixels >= 18 && downMetrics.asymmetry >= 20
    ? walkDownRaw
    : synthesizeFrontBackWalk(idleDownRaw, 40, 52, false)).map((f) => cleanNathaliaFrame(f, 40, 52));

  const walkUp = (upMetrics.diffPixels >= 18 && upMetrics.asymmetry >= 20
    ? walkUpRaw
    : synthesizeFrontBackWalk(idleUpRaw, 40, 52, true)).map((f) => cleanNathaliaFrame(f, 40, 52));

  const walkRight = (rightMetrics.diffPixels >= 20
    ? walkRightRaw
    : synthesizeSideWalkRight(idleRightRaw, 40, 52)).map((f) => cleanNathaliaFrame(f, 40, 52));

  const walkLeft = (leftMetrics.diffPixels >= 20
    ? walkLeftRaw
    : synthesizeSideWalkRight(idleLeftRaw, 40, 52)).map((f) => cleanNathaliaFrame(f, 40, 52));

  const idleDown = makeIdleCycle(idleDownRaw, 40, 52, { dir: 'down' }).map((f) => cleanNathaliaFrame(f, 40, 52));
  const idleUp = makeIdleCycle(idleUpRaw, 40, 52, { dir: 'up' }).map((f) => cleanNathaliaFrame(f, 40, 52));
  const idleRight = makeIdleCycle(idleRightRaw, 40, 52, { dir: 'right' }).map((f) => cleanNathaliaFrame(f, 40, 52));
  const idleLeft = makeIdleCycle(idleLeftRaw, 40, 52, { dir: 'left' }).map((f) => cleanNathaliaFrame(f, 40, 52));
  const danceDown = synthesizeDanceDown(idleDownRaw, 40, 52).map((f) => cleanNathaliaFrame(f, 40, 52));

  console.log(
    `✓ Nathália 4-dir + dance sprites verified (down=${downMetrics.diffPixels}, up=${upMetrics.diffPixels}, right=${rightMetrics.diffPixels}, left=${leftMetrics.diffPixels})`,
  );

  return {
    rows: [
      { key: 'nathalia_idle_down', w: 40, h: 52, frames: idleDown, direct: true },
      { key: 'nathalia_idle_up', w: 40, h: 52, frames: idleUp, direct: true },
      { key: 'nathalia_idle_right', w: 40, h: 52, frames: idleRight, direct: true },
      { key: 'nathalia_idle_left', w: 40, h: 52, frames: idleLeft, direct: true },
      { key: 'nathalia_walk_down', w: 40, h: 52, frames: walkDown, direct: true },
      { key: 'nathalia_walk_up', w: 40, h: 52, frames: walkUp, direct: true },
      { key: 'nathalia_walk_right', w: 40, h: 52, frames: walkRight, direct: true },
      { key: 'nathalia_walk_left', w: 40, h: 52, frames: walkLeft, direct: true },
      { key: 'nathalia_dance_down', w: 40, h: 52, frames: danceDown, direct: true },
    ],
  };
}

// Fallback character pixel synthesis for LOTR characters until Nano Banana manifest runs
function drawFallbackChibi(kind) {
  const w = 40, h = 52;
  const buf = new Uint8Array(w * h * 4);
  const ol = '#181425';
  const fill = (x, y, rw, rh, hex) => {
    const [r, g, b] = hexToRgb(hex);
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        setPx(buf, w, h, x + dx, y + dy, r, g, b);
      }
    }
  };
  const shaded = (x, y, rw, rh, sh, mid, hi) => {
    fill(x - 1, y - 1, rw + 2, rh + 2, ol);
    fill(x, y, rw, rh, sh);
    if (rw > 2 && rh > 2) {
      fill(x, y, rw - 1, rh - 1, mid);
      fill(x, y, Math.max(1, rw - 2), 2, hi);
    }
  };

  // Shadowed chibi silhouette tailored per LOTR character
  if (kind === 'gandalf_idle') {
    shaded(11, 2, 18, 4, '#3a4466', '#5a6988', '#8b9bb4'); // Hat brim
    shaded(15, 0, 10, 8, '#3a4466', '#5a6988', '#8b9bb4'); // Pointed hat
    shaded(14, 12, 12, 10, '#c28569', '#e8b796', '#ead4aa'); // Face
    shaded(14, 18, 12, 10, '#8b9bb4', '#c0cbdc', '#ffffff'); // White beard
    shaded(12, 26, 16, 18, '#3a4466', '#5a6988', '#8b9bb4'); // Grey cloak
    shaded(14, 44, 5, 6, '#181425', '#262b44', '#3a4466');
    shaded(21, 44, 5, 6, '#181425', '#262b44', '#3a4466');
    shaded(30, 14, 3, 34, '#3e2731', '#733e39', '#b86f50'); // Ash staff
    shaded(29, 10, 5, 5, '#f77622', '#feae34', '#fee761'); // Crystal tip
  } else if (kind === 'frodo_idle') {
    shaded(14, 14, 12, 10, '#3e2731', '#733e39', '#b86f50'); // Curls
    shaded(15, 17, 10, 8, '#c28569', '#e8b796', '#ead4aa');
    shaded(13, 25, 14, 16, '#193c3e', '#265c42', '#3e8948'); // Shire green cloak
    shaded(15, 41, 4, 8, '#733e39', '#b86f50', '#e8b796');
    shaded(21, 41, 4, 8, '#733e39', '#b86f50', '#e8b796');
    shaded(28, 28, 2, 12, '#0099db', '#2ce8f5', '#ffffff'); // Sting glint
  } else if (kind === 'sam_idle') {
    shaded(13, 14, 14, 10, '#b86f50', '#e4a672', '#ead4aa'); // Sandy curls
    shaded(15, 17, 10, 8, '#c28569', '#e8b796', '#ead4aa');
    shaded(12, 25, 16, 16, '#733e39', '#b86f50', '#265c42'); // Gardener vest + pack
    shaded(27, 25, 5, 6, '#262b44', '#3a4466', '#5a6988'); // Iron skillet
    shaded(14, 41, 5, 8, '#3e2731', '#733e39', '#b86f50');
    shaded(21, 41, 5, 8, '#3e2731', '#733e39', '#b86f50');
  } else if (kind === 'aragorn_idle') {
    shaded(13, 9, 14, 12, '#181425', '#3e2731', '#733e39'); // Dark ranger hair
    shaded(15, 12, 10, 9, '#b86f50', '#c28569', '#e8b796');
    shaded(12, 21, 16, 20, '#193c3e', '#265c42', '#733e39'); // Ranger cloak
    shaded(28, 23, 4, 6, '#265c42', '#63c74d', '#ffffff'); // Athelas sprig
    shaded(14, 41, 5, 9, '#3e2731', '#733e39', '#b86f50');
    shaded(21, 41, 5, 9, '#3e2731', '#733e39', '#b86f50');
  } else if (kind === 'legolas_idle') {
    shaded(13, 8, 14, 14, '#feae34', '#fee761', '#ead4aa'); // Long blonde hair
    shaded(15, 11, 10, 9, '#c28569', '#e8b796', '#ead4aa');
    shaded(13, 21, 14, 20, '#265c42', '#3e8948', '#63c74d'); // Elven cloak
    shaded(27, 13, 3, 24, '#733e39', '#b86f50', '#e4a672'); // Longbow
    shaded(15, 41, 4, 9, '#3e2731', '#733e39', '#b86f50');
    shaded(21, 41, 4, 9, '#3e2731', '#733e39', '#b86f50');
  } else {
    // gimli_idle
    shaded(12, 12, 16, 9, '#5a6988', '#8b9bb4', '#c0cbdc'); // Dwarven helm
    shaded(10, 13, 3, 5, '#f77622', '#feae34', '#fee761');
    shaded(27, 13, 3, 5, '#f77622', '#feae34', '#fee761');
    shaded(12, 20, 16, 12, '#733e39', '#be4a2f', '#d77643'); // Auburn beard
    shaded(11, 28, 18, 13, '#3e2731', '#733e39', '#be4a2f');
    shaded(29, 20, 5, 18, '#5a6988', '#8b9bb4', '#c0cbdc'); // Battle axe
    shaded(13, 41, 5, 8, '#262b44', '#3a4466', '#5a6988');
    shaded(22, 41, 5, 8, '#262b44', '#3a4466', '#5a6988');
  }
  return buf;
}

function drawFallbackProp(kind) {
  const buf = new Uint8Array(32 * 32 * 4);
  const ol = '#181425';
  const fill = (x, y, rw, rh, hex) => {
    const [r, g, b] = hexToRgb(hex);
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) setPx(buf, 32, 32, x + dx, y + dy, r, g, b);
    }
  };
  const shaded = (x, y, rw, rh, sh, mid, hi) => {
    fill(x - 1, y - 1, rw + 2, rh + 2, ol);
    fill(x, y, rw, rh, sh);
    if (rw > 2 && rh > 2) {
      fill(x, y, rw - 1, rh - 1, mid);
      fill(x, y, Math.max(1, rw - 2), 2, hi);
    }
  };

  if (kind === 'firework_crate') {
    shaded(8, 12, 16, 13, '#3e2731', '#733e39', '#b86f50');
    fill(10, 17, 12, 2, '#feae34');
    shaded(11, 7, 4, 6, '#a22633', '#e43b44', '#fee761');
    shaded(17, 6, 4, 7, '#124e89', '#0099db', '#2ce8f5');
  } else if (kind === 'placa_moria_enigmas') {
    shaded(7, 5, 18, 22, '#262b44', '#3a4466', '#8b9bb4');
    fill(11, 10, 10, 2, '#2ce8f5');
    fill(13, 14, 6, 2, '#ffffff');
    fill(11, 18, 10, 2, '#2ce8f5');
  } else if (kind === 'mesa_lembas') {
    shaded(6, 12, 20, 12, '#3e2731', '#733e39', '#b86f50');
    shaded(9, 9, 6, 5, '#265c42', '#3e8948', '#63c74d'); // Mallorn leaf wrap
    shaded(17, 9, 6, 5, '#b86f50', '#e4a672', '#ead4aa'); // Lembas
  }
  return buf;
}

function blitFrame(atlasBuf, atlasW, ox, oy, src, w, h) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4;
      if (src[si + 3] === 0) continue;
      const di = ((oy + y) * atlasW + (ox + x)) * 4;
      atlasBuf[di] = src[si];
      atlasBuf[di + 1] = src[si + 1];
      atlasBuf[di + 2] = src[si + 2];
      atlasBuf[di + 3] = 255;
    }
  }
}

export async function upgradeLegacyCharactersAtlas(context) {
  const { resolveGeneratedFile, toIndexedWebp, resampleNearestCenter, anchorToEndesga32, removeExteriorBgFloodFill, cleanExteriorOutline } = context;
  const atlasImgPath = 'public/assets/sprites/characters_atlas.webp';
  const atlasJsonPath = 'src/generated/characters_atlas.json';
  if (!fs.existsSync(atlasImgPath) || !fs.existsSync(atlasJsonPath)) return;

  const s1Path = resolveGeneratedFile('overworld_sprites_1.jpg', { required: false });
  if (!s1Path) return;

  const oldMeta = JSON.parse(fs.readFileSync(atlasJsonPath, 'utf8'));
  const oldAtlasFileBuf = fs.readFileSync(atlasImgPath);
  const { data: oldAtlas, info: oldInfo } = await sharp(oldAtlasFileBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  // Helper to extract tight cell from overworld_sprites_1.jpg
  const extractS1 = async (c, r) => {
    const s1Buf = fs.readFileSync(s1Path);
    const meta = await sharp(s1Buf).metadata();
    const cw = Math.floor(meta.width / 4);
    const ch = Math.floor(meta.height / 4);
    const tx = Math.floor(cw * 0.03);
    const ty = Math.floor(ch * 0.03);
    const { data, info } = await sharp(s1Buf)
      .extract({ left: c * cw + tx, top: r * ch + ty, width: cw - tx * 2, height: ch - ty * 2 })
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    removeExteriorBgFloodFill(data, info.width, info.height, (rr, gg, bb) => gg > 95 && gg > rr * 1.22 && gg > bb * 1.22, true);
    const { minX, minY, maxX, maxY } = getOpaqueBounds(data, info.width, info.height);
    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const crop = new Uint8Array(cropW * cropH * 4);
    for (let y = 0; y < cropH; y++) {
      for (let x = 0; x < cropW; x++) {
        const si = ((minY + y) * info.width + (minX + x)) * 4;
        const di = (y * cropW + x) * 4;
        crop[di] = data[si]; crop[di + 1] = data[si + 1]; crop[di + 2] = data[si + 2]; crop[di + 3] = data[si + 3];
      }
    }
    const inner = resampleNearestCenter(crop, cropW, cropH, 38, 50, { fit: 'contain' });
    const padded = new Uint8Array(40 * 52 * 4);
    for (let y = 0; y < 50; y++) {
      for (let x = 0; x < 38; x++) {
        const si = (y * 38 + x) * 4;
        const di = ((y + 1) * 40 + (x + 1)) * 4;
        padded[di] = inner[si]; padded[di + 1] = inner[si + 1]; padded[di + 2] = inner[si + 2]; padded[di + 3] = inner[si + 3];
      }
    }
    cleanExteriorOutline(padded, 40, 52);
    anchorToEndesga32(padded, 40, 52, { strength: 0.4 });
    return padded;
  };

  const nathDown = await extractS1(0, 0);
  const nathUp = await extractS1(2, 0);
  const nathRight = await extractS1(3, 0);
  const nathLeft = flipH(nathRight, 40, 52);

  const nathRows = [
    { key: 'nathalia_idle_down', frames: makeIdleCycle(nathDown, 40, 52, { dir: 'down' }) },
    { key: 'nathalia_idle_up', frames: makeIdleCycle(nathUp, 40, 52, { dir: 'up' }) },
    { key: 'nathalia_idle_right', frames: makeIdleCycle(nathRight, 40, 52, { dir: 'right' }) },
    { key: 'nathalia_idle_left', frames: makeIdleCycle(nathLeft, 40, 52, { dir: 'left' }) },
    { key: 'nathalia_walk_down', frames: synthesizeFrontBackWalk(nathDown, 40, 52, false) },
    { key: 'nathalia_walk_up', frames: synthesizeFrontBackWalk(nathUp, 40, 52, true) },
    { key: 'nathalia_walk_right', frames: synthesizeSideWalkRight(nathRight, 40, 52) },
  ];
  nathRows.push({
    key: 'nathalia_walk_left',
    frames: nathRows[6].frames.map((f) => flipH(f, 40, 52)),
  });

  // Collect existing non-nathalia rows from old atlas
  const preservedRows = [];
  for (const [k, fList] of Object.entries(oldMeta.frames)) {
    if (k.startsWith('nathalia_')) continue;
    preservedRows.push({ key: k, frames: fList });
  }

  const extraChars = ['gandalf_idle', 'frodo_idle', 'sam_idle', 'aragorn_idle', 'legolas_idle', 'gimli_idle']
    .filter((k) => !oldMeta.frames[k]);
  const extraProps = ['firework_crate_idle', 'placa_moria_enigmas_idle', 'mesa_lembas_idle']
    .filter((k) => !oldMeta.frames[k]);

  const atlasW = 160;
  let totalH = 0;
  const newRows = [];
  for (const nr of nathRows) {
    newRows.push({ key: nr.key, y: totalH, w: 40, h: 52, bufs: nr.frames });
    totalH += 52;
  }
  for (const pr of preservedRows) {
    const w = pr.frames[0].w;
    const h = pr.frames[0].h;
    const bufs = pr.frames.map((rect) => {
      const b = new Uint8Array(w * h * 4);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const si = ((rect.y + y) * oldInfo.width + (rect.x + x)) * 4;
          const di = (y * w + x) * 4;
          b[di] = oldAtlas[si]; b[di + 1] = oldAtlas[si + 1]; b[di + 2] = oldAtlas[si + 2]; b[di + 3] = oldAtlas[si + 3];
        }
      }
      return b;
    });
    newRows.push({ key: pr.key, y: totalH, w, h, bufs });
    totalH += h;
  }
  for (const ck of extraChars) {
    const base = drawFallbackChibi(ck);
    const bufs = makeIdleCycle(base, 40, 52, { dir: 'down' });
    newRows.push({ key: ck, y: totalH, w: 40, h: 52, bufs });
    totalH += 52;
  }
  for (const pk of extraProps) {
    const base = drawFallbackProp(pk.replace(/_idle$/, ''));
    newRows.push({ key: pk, y: totalH, w: 32, h: 32, bufs: [base, base, base, base] });
    totalH += 32;
  }

  const atlasBuf = new Uint8Array(atlasW * totalH * 4);
  const frames = {};
  for (const row of newRows) {
    frames[row.key] = [];
    for (let f = 0; f < 4; f++) {
      const fx = f * row.w;
      blitFrame(atlasBuf, atlasW, fx, row.y, row.bufs[f % row.bufs.length], row.w, row.h);
      frames[row.key].push({ x: fx, y: row.y, w: row.w, h: row.h });
    }
  }

  const tmpAtlasPath = 'public/assets/sprites/.tmp_characters_atlas.webp';
  await toIndexedWebp(atlasBuf, atlasW, totalH, tmpAtlasPath, { binaryAlpha: true, anchorStrength: 0.4 });
  fs.renameSync(tmpAtlasPath, atlasImgPath);
  fs.writeFileSync(atlasJsonPath, JSON.stringify({ width: atlasW, height: totalH, frames }, null, 2));
  console.log(`✓ Upgraded characters_atlas.webp (${atlasW}x${totalH}, 4-dir leg-stride Nathalia + LOTR sprites)`);
}
