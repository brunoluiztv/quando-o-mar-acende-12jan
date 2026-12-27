import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PALETTE = {
  bg: '#181425',
  panel: '#262b44',
  slate: '#3a4466',
  mistDark: '#5a6988',
  mistMid: '#8b9bb4',
  mistLight: '#c0cbdc',
  white: '#ffffff',
  sandLight: '#ead4aa',
  sandWarm: '#e4a672',
  sandShadow: '#b86f50',
  woodDark: '#733e39',
  bark: '#3e2731',
  crimsonDark: '#a22633',
  soulRed: '#e43b44',
  alertOrange: '#f77622',
  amber: '#feae34',
  gold: '#fee761',
  healGreen: '#63c74d',
  leafGreen: '#3e8948',
  pineMid: '#265c42',
  pineDark: '#193c3e',
  seaDeep: '#124e89',
  seaBright: '#0099db',
  cyanGlow: '#2ce8f5',
  velvet: '#68386c',
  plum: '#b55088',
  blossom: '#f6757a',
  skin: '#e8b796',
  skinShadow: '#c28569',
  terracotta: '#be4a2f',
  terracottaLight: '#d77643',
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hash2(a, b, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = new Uint8Array(w * h * 4);
  }

  px(x, y, hex, ox = 0, oy = 0) {
    const xi = Math.round(x + ox);
    const yi = Math.round(y + oy);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const [r, g, b] = hexToRgb(hex);
    const i = (yi * this.w + xi) * 4;
    this.buf[i] = r;
    this.buf[i + 1] = g;
    this.buf[i + 2] = b;
    this.buf[i + 3] = 255;
  }

  fill(x, y, w, h, hex, ox = 0, oy = 0) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.px(x + dx, y + dy, hex, ox, oy);
      }
    }
  }

  blitFrom(srcBuf, sw, sh, sx, sy, dx, dy, w, h) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const si = ((sy + y) * sw + (sx + x)) * 4;
        if (srcBuf[si + 3] === 0) continue;
        const tx = dx + x;
        const ty = dy + y;
        if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) continue;
        const di = (ty * this.w + tx) * 4;
        this.buf[di] = srcBuf[si];
        this.buf[di + 1] = srcBuf[si + 1];
        this.buf[di + 2] = srcBuf[si + 2];
        this.buf[di + 3] = 255;
      }
    }
  }
}

function drawFloorTile(pc, ox, oy, tileId, variant, animFrame = 0, bioLit = false) {
  const v = variant & 3;
  const rng = (x, y, salt = 0) => hash2(x + v * 17, y + tileId * 31, salt);

  switch (tileId) {
    case 1: {
      // Coastal restinga grass (wind-swept multi-tone blades & tiny restinga flowers)
      pc.fill(0, 0, 16, 16, PALETTE.leafGreen, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng(x, y, 1) % 16;
          if (r < 3) pc.px(x, y, PALETTE.pineMid, ox, oy);
          else if (r === 14) pc.px(x, y, PALETTE.healGreen, ox, oy);
        }
      }
      // Curved wind-bent grass blade clusters
      const tufts = [
        [2 + (v % 2), 3],
        [9 + ((v + 1) % 2), 6],
        [4 + ((v * 2) % 3), 12],
        [12, 13 - (v % 2)],
      ];
      for (const [tx, ty] of tufts) {
        pc.px(tx, ty, PALETTE.pineDark, ox, oy);
        pc.px(tx + 1, ty, PALETTE.pineMid, ox, oy);
        pc.px(tx + 1, ty - 1, PALETTE.healGreen, ox, oy);
        pc.px(tx + 2, ty - 1, PALETTE.healGreen, ox, oy);
      }
      if (v === 1) {
        pc.px(6, 5, PALETTE.plum, ox, oy);
        pc.px(7, 5, PALETTE.blossom, ox, oy);
        pc.px(6, 6, PALETTE.pineMid, ox, oy);
      } else if (v === 3) {
        pc.px(11, 3, PALETTE.gold, ox, oy);
        pc.px(12, 3, PALETTE.white, ox, oy);
        pc.px(11, 4, PALETTE.pineMid, ox, oy);
      }
      break;
    }

    case 2: {
      // Sunny beach sand with textured wind ripples, pebbles, and tiny shell flecks
      pc.fill(0, 0, 16, 16, PALETTE.sandLight, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng(x, y, 2) % 24;
          if (r < 3) pc.px(x, y, PALETTE.sandWarm, ox, oy);
          else if (r === 23) pc.px(x, y, PALETTE.white, ox, oy);
        }
      }
      const rY1 = 3 + (v % 3);
      const rY2 = 10 + ((v + 1) % 3);
      pc.fill(1 + v, rY1, 5, 1, PALETTE.sandWarm, ox, oy);
      pc.fill(2 + v, rY1 + 1, 3, 1, PALETTE.sandShadow, ox, oy);
      pc.fill(8 - v, rY2, 6, 1, PALETTE.sandWarm, ox, oy);
      if (v === 2) {
        pc.px(12, 5, PALETTE.blossom, ox, oy);
        pc.px(13, 5, PALETTE.white, ox, oy);
      } else if (v === 3) {
        pc.px(4, 13, PALETTE.sandShadow, ox, oy);
        pc.px(5, 13, PALETTE.mistMid, ox, oy);
      }
      break;
    }

    case 3: {
      // Wet shoreline (animated surf wash over wet sand, optional cyan bio glow)
      pc.fill(0, 0, 16, 16, PALETTE.sandWarm, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (y >= 9) pc.px(x, y, PALETTE.sandShadow, ox, oy);
          else if ((rng(x, y, 3) % 7) === 0) pc.px(x, y, PALETTE.sandLight, ox, oy);
        }
      }
      const shift = (animFrame * 3 + v * 4) % 16;
      const foam = bioLit ? PALETTE.cyanGlow : PALETTE.white;
      const foamSub = bioLit ? PALETTE.seaBright : PALETTE.mistLight;
      for (let x = 0; x < 16; x++) {
        const waveY = 9 + Math.round(Math.sin(((x + shift) / 16) * Math.PI * 2) * 1.4);
        pc.px(x, waveY, foamSub, ox, oy);
        if ((x + shift) % 3 !== 0) pc.px(x, waveY + 1, foam, ox, oy);
        if (waveY + 3 < 16) pc.px(x, waveY + 3, PALETTE.seaBright, ox, oy);
      }
      pc.fill(0, 14, 16, 2, PALETTE.seaDeep, ox, oy);
      if (bioLit) {
        pc.px((3 + animFrame * 3) % 15, 13, PALETTE.cyanGlow, ox, oy);
        pc.px((11 + animFrame * 2) % 15, 14, PALETTE.white, ox, oy);
      }
      break;
    }

    case 4: {
      // Deep animated ocean water with crest ripples & optional Aliivibrio bioluminescence
      pc.fill(0, 0, 16, 16, PALETTE.seaDeep, ox, oy);
      const off = (animFrame * 3 + v * 2) % 16;
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng((x + off) & 15, y, 4) % 16;
          if (r < 2) pc.px(x, y, PALETTE.panel, ox, oy);
        }
      }
      for (let band = 0; band < 3; band++) {
        const by = 2 + band * 5;
        const bx = (off + band * 5 + v * 3) % 16;
        for (let k = 0; k < 6; k++) {
          const cx = (bx + k) % 16;
          pc.px(cx, by, PALETTE.seaBright, ox, oy);
          if (k === 2 || k === 3) {
            pc.px(cx, by - 1 >= 0 ? by - 1 : by, bioLit ? PALETTE.cyanGlow : PALETTE.mistLight, ox, oy);
          }
        }
      }
      if (bioLit) {
        for (let i = 0; i < 4; i++) {
          const sx = (i * 4 + animFrame * 3 + v * 2) % 16;
          const sy = (i * 5 + v * 3) % 16;
          pc.px(sx, sy, (i + animFrame) % 2 === 0 ? PALETTE.cyanGlow : PALETTE.white, ox, oy);
        }
      }
      break;
    }

    case 5: {
      // La Push tall misty Sitka spruce canopy (SOLID)
      pc.fill(0, 0, 16, 16, PALETTE.pineDark, ox, oy);
      // Pine needle floor speckles
      pc.px(1, 14, PALETTE.pineMid, ox, oy);
      pc.px(14, 15, PALETTE.pineMid, ox, oy);
      // Trunk base
      pc.fill(6, 12, 4, 4, PALETTE.bark, ox, oy);
      pc.fill(7, 12, 2, 4, PALETTE.woodDark, ox, oy);
      // Organic scalloped conifer boughs
      pc.fill(2, 10, 12, 3, PALETTE.pineMid, ox, oy);
      pc.px(1, 11, PALETTE.pineMid, ox, oy);
      pc.px(14, 11, PALETTE.pineMid, ox, oy);
      pc.fill(3, 7, 10, 3, PALETTE.pineMid, ox, oy);
      pc.fill(4, 4, 8, 4, PALETTE.leafGreen, ox, oy);
      pc.fill(6, 1, 4, 3, PALETTE.leafGreen, ox, oy);
      pc.px(7, 0, PALETTE.healGreen, ox, oy);
      // Tiered highlights & misty mistletoe flecks
      pc.fill(5, 2, 2, 2, PALETTE.healGreen, ox, oy);
      pc.fill(4, 5, 3, 1, PALETTE.healGreen, ox, oy);
      pc.fill(3, 8, 3, 1, PALETTE.healGreen, ox, oy);
      pc.px(11, 10, PALETTE.pineDark, ox, oy);
      pc.px(4, 10, PALETTE.pineDark, ox, oy);
      if (v % 2 === 0) {
        pc.fill(1, 13, 3, 1, PALETTE.mistDark, ox, oy);
      } else {
        pc.fill(11, 12, 4, 1, PALETTE.mistDark, ox, oy);
      }
      break;
    }

    case 6: {
      // La Push wet slate beach with rounded damp river/sea pebbles
      pc.fill(0, 0, 16, 16, PALETTE.slate, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng(x, y, 6) % 16;
          if (r < 3) pc.px(x, y, PALETTE.panel, ox, oy);
          else if (r === 15) pc.px(x, y, PALETTE.mistDark, ox, oy);
        }
      }
      // Wet smooth pebbles
      const p1x = 2 + (v % 3);
      const p1y = 3 + (v % 2);
      pc.fill(p1x, p1y, 4, 3, PALETTE.panel, ox, oy);
      pc.fill(p1x, p1y, 3, 2, PALETTE.mistDark, ox, oy);
      pc.px(p1x + 1, p1y, PALETTE.mistMid, ox, oy);

      const p2x = 9 + (v % 2);
      const p2y = 10 + ((v + 1) % 2);
      pc.fill(p2x, p2y, 4, 3, PALETTE.panel, ox, oy);
      pc.fill(p2x, p2y, 3, 2, PALETTE.mistDark, ox, oy);
      pc.px(p2x, p2y, PALETTE.mistMid, ox, oy);
      break;
    }

    case 7: {
      // Dark bioluminescent shore (dormant slate/indigo vs lit Aliivibrio wave arcs)
      pc.fill(0, 0, 16, 16, PALETTE.panel, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng(x, y, 7) % 12;
          if (r < 2) pc.px(x, y, PALETTE.bg, ox, oy);
          else if (r === 11) pc.px(x, y, PALETTE.slate, ox, oy);
        }
      }
      if (bioLit) {
        const shift = (animFrame * 3 + v * 2) % 16;
        for (let x = 0; x < 16; x++) {
          const y1 = 4 + Math.round(Math.sin(((x + shift) / 16) * Math.PI * 2));
          const y2 = 11 + Math.round(Math.cos(((x + shift) / 16) * Math.PI * 2));
          pc.px(x, y1, PALETTE.seaBright, ox, oy);
          if ((x + animFrame) % 2 === 0) pc.px(x, y1 + 1, PALETTE.cyanGlow, ox, oy);
          pc.px(x, y2, PALETTE.cyanGlow, ox, oy);
          if ((x + shift) % 5 === 0) pc.px(x, y2 - 1, PALETTE.white, ox, oy);
        }
      } else {
        pc.fill(2 + v, 6, 5, 1, PALETTE.slate, ox, oy);
        pc.fill(9 - v, 12, 4, 1, PALETTE.slate, ox, oy);
      }
      break;
    }

    case 8: {
      // Cidade Baixa / Verona irregular cobblestone street
      pc.fill(0, 0, 16, 16, PALETTE.panel, ox, oy);
      const stones = [
        [1, 1, 6, 6],
        [8, 1, 7, 5],
        [1, 8, 5, 7],
        [7, 7, 8, 8],
      ];
      for (let i = 0; i < stones.length; i++) {
        const [sx, sy, sw, sh] = stones[i];
        const jx = (sx + (v === i ? 1 : 0)) % 14;
        pc.fill(jx, sy, sw, sh, PALETTE.slate, ox, oy);
        pc.fill(jx, sy, sw - 1, 1, PALETTE.mistDark, ox, oy);
        pc.fill(jx, sy, 1, sh - 1, PALETTE.mistDark, ox, oy);
        if ((i + v) % 3 === 0) pc.px(jx + 1, sy + 1, PALETTE.mistMid, ox, oy);
      }
      if (v === 2) {
        pc.px(6, 7, PALETTE.pineMid, ox, oy);
        pc.px(7, 7, PALETTE.leafGreen, ox, oy);
      }
      break;
    }

    case 9: {
      // Belle Epoque plum velvet & gilded stone tile
      pc.fill(0, 0, 16, 16, PALETTE.slate, ox, oy);
      pc.fill(1, 1, 14, 14, PALETTE.velvet, ox, oy);
      pc.fill(1, 1, 14, 1, PALETTE.bark, ox, oy);
      pc.fill(1, 14, 14, 1, PALETTE.bg, ox, oy);
      // Woven diagonal sheen
      for (let k = 2; k < 14; k += 3) {
        pc.px(k, (k + v * 2) % 12 + 2, PALETTE.plum, ox, oy);
      }
      // Corner / center gold inlay
      if (v === 0) {
        pc.px(7, 7, PALETTE.amber, ox, oy);
        pc.px(8, 7, PALETTE.gold, ox, oy);
        pc.px(7, 8, PALETTE.gold, ox, oy);
        pc.px(8, 8, PALETTE.amber, ox, oy);
      } else {
        pc.px(2, 2, PALETTE.amber, ox, oy);
        pc.px(13, 13, PALETTE.amber, ox, oy);
      }
      break;
    }

    case 10: {
      // Weathered wooden pier planks with wood grain & brass nails
      pc.fill(0, 0, 16, 16, PALETTE.bark, ox, oy);
      for (const py of [1, 9]) {
        pc.fill(0, py, 16, 6, PALETTE.woodDark, ox, oy);
        pc.fill(0, py, 16, 2, PALETTE.sandShadow, ox, oy);
        pc.fill(1 + v, py + 1, 5, 1, PALETTE.sandWarm, ox, oy);
        pc.fill(8 - v, py + 3, 4, 1, PALETTE.bark, ox, oy);
        // Plank joint & brass nails
        const joint = py === 1 ? 6 + v * 2 : 11 - v * 2;
        pc.fill(joint, py, 1, 6, PALETTE.bg, ox, oy);
        pc.px(Math.max(1, joint - 2), py + 2, PALETTE.amber, ox, oy);
        pc.px(Math.min(14, joint + 2), py + 4, PALETTE.gold, ox, oy);
      }
      break;
    }

    case 11: {
      // Stratified cliff rock / stone wall (SOLID)
      pc.fill(0, 0, 16, 16, PALETTE.bg, ox, oy);
      pc.fill(1, 1, 14, 14, PALETTE.panel, ox, oy);
      pc.fill(1, 1, 14, 9, PALETTE.slate, ox, oy);
      pc.fill(2, 2, 12, 3, PALETTE.mistDark, ox, oy);
      pc.fill(2 + v, 2, 5, 1, PALETTE.mistMid, ox, oy);
      // Cracks & strata
      pc.fill(3, 6, 4, 1, PALETTE.bg, ox, oy);
      pc.fill(9, 8, 5, 1, PALETTE.bg, ox, oy);
      pc.px(7, 7, PALETTE.bg, ox, oy);
      if (v === 1 || v === 3) {
        pc.px(2, 12, PALETTE.pineMid, ox, oy);
        pc.px(3, 12, PALETTE.leafGreen, ox, oy);
      }
      break;
    }

    case 12: {
      // Cliff trail / windswept packed dirt path
      pc.fill(0, 0, 16, 16, PALETTE.woodDark, ox, oy);
      pc.fill(1, 1, 14, 14, PALETTE.sandShadow, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng(x, y, 12) % 16;
          if (r < 2) pc.px(x, y, PALETTE.woodDark, ox, oy);
          else if (r === 15) pc.px(x, y, PALETTE.sandWarm, ox, oy);
        }
      }
      pc.fill(3 + v, 4, 3, 2, PALETTE.sandWarm, ox, oy);
      pc.fill(10 - v, 11, 2, 2, PALETTE.sandLight, ox, oy);
      pc.px(6, 9, PALETTE.bark, ox, oy);
      break;
    }

    case 13: {
      // Bohemian club wooden stage planks with warm amber stage gleam
      pc.fill(0, 0, 16, 16, PALETTE.bark, ox, oy);
      for (const py of [0, 8]) {
        pc.fill(0, py, 16, 7, PALETTE.woodDark, ox, oy);
        pc.fill(0, py + 1, 16, 3, PALETTE.sandShadow, ox, oy);
        pc.fill(2 + v * 2, py + 2, 4, 1, PALETTE.amber, ox, oy);
        pc.px(1, py + 5, PALETTE.bg, ox, oy);
        pc.px(14, py + 5, PALETTE.bg, ox, oy);
      }
      break;
    }

    case 14: {
      // Middle-earth Shire / Ithilien meadow grass (vibrant greens + tiny daisies/clovers)
      pc.fill(0, 0, 16, 16, PALETTE.leafGreen, ox, oy);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng(x, y, 14) % 16;
          if (r < 3) pc.px(x, y, PALETTE.pineMid, ox, oy);
          else if (r >= 13) pc.px(x, y, PALETTE.healGreen, ox, oy);
        }
      }
      // Clover blades
      pc.px(3 + v, 4, PALETTE.pineDark, ox, oy);
      pc.px(4 + v, 3, PALETTE.healGreen, ox, oy);
      pc.px(11 - v, 11, PALETTE.pineDark, ox, oy);
      pc.px(12 - v, 10, PALETTE.healGreen, ox, oy);
      if (v === 0 || v === 2) {
        // Tiny Shire daisy
        pc.px(8, 7, PALETTE.white, ox, oy);
        pc.px(9, 7, PALETTE.gold, ox, oy);
        pc.px(8, 8, PALETTE.pineMid, ox, oy);
      }
      break;
    }

    case 15: {
      // Elven / Hobbit rounded cobblestone road with subtle moss joints
      pc.fill(0, 0, 16, 16, PALETTE.slate, ox, oy);
      const stones = [
        [1, 1, 6, 6],
        [8, 1, 7, 6],
        [1, 8, 7, 7],
        [9, 8, 6, 7],
      ];
      for (let i = 0; i < stones.length; i++) {
        const [sx, sy, sw, sh] = stones[i];
        pc.fill(sx, sy, sw, sh, PALETTE.mistDark, ox, oy);
        pc.fill(sx + 1, sy + 1, sw - 2, sh - 2, PALETTE.mistMid, ox, oy);
        pc.fill(sx + 1, sy + 1, sw - 3, 1, PALETTE.mistLight, ox, oy);
      }
      // Shire moss tufts in mortar
      pc.px(7, 4 + v, PALETTE.pineMid, ox, oy);
      pc.px(4 + v * 2, 7, PALETTE.leafGreen, ox, oy);
      if (v === 3) pc.px(11, 10, PALETTE.white, ox, oy);
      break;
    }

    case 16: {
      // Mallorn golden-leaf canopy tree with silver-grey bark (SOLID)
      pc.fill(0, 0, 16, 16, PALETTE.pineMid, ox, oy);
      pc.px(1, 13, PALETTE.leafGreen, ox, oy);
      pc.px(13, 14, PALETTE.amber, ox, oy);
      pc.px(3, 14, PALETTE.gold, ox, oy);
      // Smooth silver-grey Mallorn trunk
      pc.fill(6, 10, 4, 6, PALETTE.mistDark, ox, oy);
      pc.fill(7, 10, 2, 6, PALETTE.mistLight, ox, oy);
      // Rounded organic golden leaf crown
      pc.fill(4, 1, 8, 1, PALETTE.amber, ox, oy);
      pc.fill(2, 2, 12, 7, PALETTE.alertOrange, ox, oy);
      pc.fill(1, 4, 14, 4, PALETTE.alertOrange, ox, oy);
      pc.fill(3, 2, 10, 6, PALETTE.amber, ox, oy);
      pc.fill(2, 4, 12, 3, PALETTE.amber, ox, oy);
      pc.fill(4, 2, 7, 4, PALETTE.gold, ox, oy);
      pc.fill(5, 1, 5, 2, PALETTE.gold, ox, oy);
      pc.fill(6 + (v % 2), 2, 3, 2, PALETTE.white, ox, oy);
      // Leafy edge clusters & underside shadow
      pc.fill(3, 9, 3, 1, PALETTE.bark, ox, oy);
      pc.fill(10, 9, 3, 1, PALETTE.bark, ox, oy);
      pc.px(1, 6, PALETTE.gold, ox, oy);
      pc.px(14, 5, PALETTE.amber, ox, oy);
      break;
    }

    case 17: {
      // Misty Mountain slate cliff (SOLID)
      pc.fill(0, 0, 16, 16, PALETTE.bg, ox, oy);
      pc.fill(1, 1, 14, 14, PALETTE.panel, ox, oy);
      pc.fill(1, 1, 14, 8, PALETTE.slate, ox, oy);
      pc.fill(2, 1, 12, 4, PALETTE.mistDark, ox, oy);
      pc.fill(3, 1, 8, 2, PALETTE.mistLight, ox, oy); // Misty crest snow/fog
      // Sharp jagged strata lines
      pc.fill(2, 6, 5, 1, PALETTE.bg, ox, oy);
      pc.fill(8, 10, 6, 1, PALETTE.bg, ox, oy);
      if (v === 2) {
        // Subtle Elven ithildin rune trace
        pc.px(7, 4, PALETTE.cyanGlow, ox, oy);
        pc.px(8, 5, PALETTE.seaBright, ox, oy);
      }
      break;
    }

    case 18: {
      // Lothlorien silver-blue animated brook (SOLID)
      pc.fill(0, 0, 16, 16, PALETTE.seaDeep, ox, oy);
      const shift = (animFrame * 3 + v * 3) % 16;
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const r = rng((x + shift) & 15, y, 18) % 12;
          if (r < 2) pc.px(x, y, PALETTE.seaBright, ox, oy);
        }
      }
      for (let rowBand of [3, 8, 13]) {
        const bx = (shift + rowBand * 2) % 16;
        for (let k = 0; k < 5; k++) {
          const cx = (bx + k) % 16;
          pc.px(cx, rowBand, PALETTE.cyanGlow, ox, oy);
          if (k === 2) pc.px(cx, rowBand - 1, PALETTE.white, ox, oy);
        }
      }
      // Starlight reflection sparkles
      pc.px((5 + animFrame * 2) % 15, 6, PALETTE.mistLight, ox, oy);
      pc.px((12 + animFrame * 3) % 15, 11, PALETTE.white, ox, oy);
      break;
    }
  }
}

function drawAutotileMask(pc, ox, oy, kind, mask) {
  const hasN = (mask & 1) !== 0;
  const hasE = (mask & 2) !== 0;
  const hasS = (mask & 4) !== 0;
  const hasW = (mask & 8) !== 0;

  if (kind === 'edge_shore_foam' || kind === 'edge_shore_bio') {
    const cMain = kind === 'edge_shore_bio' ? PALETTE.cyanGlow : PALETTE.white;
    const cSub = kind === 'edge_shore_bio' ? PALETTE.seaBright : PALETTE.mistLight;
    if (hasN) {
      for (let x = 0; x < 16; x++) {
        pc.px(x, 0, cSub, ox, oy);
        if (x % 2 === 0) pc.px(x, 1, cMain, ox, oy);
      }
    }
    if (hasS) {
      for (let x = 0; x < 16; x++) {
        pc.px(x, 15, cSub, ox, oy);
        if (x % 2 === 1) pc.px(x, 14, cMain, ox, oy);
      }
    }
    if (hasW) {
      for (let y = 0; y < 16; y++) {
        pc.px(0, y, cSub, ox, oy);
        if (y % 2 === 0) pc.px(1, y, cMain, ox, oy);
      }
    }
    if (hasE) {
      for (let y = 0; y < 16; y++) {
        pc.px(15, y, cSub, ox, oy);
        if (y % 2 === 1) pc.px(14, y, cMain, ox, oy);
      }
    }
    return;
  }

  if (kind === 'edge_grass_to_sand' || kind === 'edge_meadow_to_stone') {
    const dark = PALETTE.pineMid;
    const mid = PALETTE.leafGreen;
    const hi = PALETTE.healGreen;
    if (hasN) {
      for (let x = 0; x < 16; x += 2) {
        pc.px(x, 0, dark, ox, oy);
        pc.px(x + 1, 0, mid, ox, oy);
        if (x % 4 === 0) pc.px(x, 1, hi, ox, oy);
      }
    }
    if (hasS) {
      for (let x = 0; x < 16; x += 2) {
        pc.px(x, 15, dark, ox, oy);
        pc.px(x + 1, 15, mid, ox, oy);
        if (x % 4 === 2) pc.px(x + 1, 14, hi, ox, oy);
      }
    }
    if (hasW) {
      for (let y = 0; y < 16; y += 2) {
        pc.px(0, y, dark, ox, oy);
        pc.px(0, y + 1, mid, ox, oy);
        if (y % 4 === 0) pc.px(1, y, hi, ox, oy);
      }
    }
    if (hasE) {
      for (let y = 0; y < 16; y += 2) {
        pc.px(15, y, dark, ox, oy);
        pc.px(15, y + 1, mid, ox, oy);
        if (y % 4 === 2) pc.px(14, y + 1, hi, ox, oy);
      }
    }
    return;
  }

  if (kind === 'edge_cliff_shadow') {
    if (hasN) {
      pc.fill(0, 0, 16, 2, PALETTE.bg, ox, oy);
      for (let x = 0; x < 16; x += 2) pc.px(x, 2, PALETTE.panel, ox, oy);
    }
    if (hasS) {
      pc.fill(0, 15, 16, 1, PALETTE.bg, ox, oy);
    }
    if (hasW) {
      pc.fill(0, 0, 2, 16, PALETTE.bg, ox, oy);
      for (let y = 0; y < 16; y += 2) pc.px(2, y, PALETTE.panel, ox, oy);
    }
    if (hasE) {
      pc.fill(14, 0, 2, 16, PALETTE.bg, ox, oy);
    }
    return;
  }

  if (kind === 'edge_pier_timber') {
    if (hasN) {
      pc.fill(0, 0, 16, 2, PALETTE.bark, ox, oy);
      pc.px(3, 0, PALETTE.amber, ox, oy);
      pc.px(12, 0, PALETTE.amber, ox, oy);
    }
    if (hasS) {
      pc.fill(0, 14, 16, 2, PALETTE.bg, ox, oy);
      pc.fill(0, 13, 16, 1, PALETTE.bark, ox, oy);
    }
    if (hasW) {
      pc.fill(0, 0, 2, 16, PALETTE.bark, ox, oy);
      pc.px(0, 4, PALETTE.amber, ox, oy);
      pc.px(0, 12, PALETTE.amber, ox, oy);
    }
    if (hasE) {
      pc.fill(14, 0, 2, 16, PALETTE.bark, ox, oy);
      pc.px(15, 4, PALETTE.amber, ox, oy);
      pc.px(15, 12, PALETTE.amber, ox, oy);
    }
    return;
  }

  if (kind === 'edge_path_border') {
    if (hasN) {
      for (let x = 1; x < 15; x += 3) {
        pc.px(x, 0, PALETTE.woodDark, ox, oy);
        pc.px(x + 1, 0, PALETTE.sandWarm, ox, oy);
      }
    }
    if (hasS) {
      for (let x = 0; x < 15; x += 3) {
        pc.px(x, 15, PALETTE.woodDark, ox, oy);
        pc.px(x + 1, 15, PALETTE.sandShadow, ox, oy);
      }
    }
    if (hasW) {
      for (let y = 1; y < 15; y += 3) pc.px(0, y, PALETTE.woodDark, ox, oy);
    }
    if (hasE) {
      for (let y = 0; y < 15; y += 3) pc.px(15, y, PALETTE.woodDark, ox, oy);
    }
    return;
  }

  if (kind === 'edge_brook_bank') {
    if (hasN) {
      for (let x = 0; x < 16; x++) {
        pc.px(x, 0, x % 3 === 0 ? PALETTE.mistLight : PALETTE.mistDark, ox, oy);
        if (x % 4 === 1) pc.px(x, 1, PALETTE.pineMid, ox, oy);
      }
    }
    if (hasS) {
      for (let x = 0; x < 16; x++) {
        pc.px(x, 15, x % 3 === 1 ? PALETTE.mistLight : PALETTE.mistDark, ox, oy);
      }
    }
    if (hasW) {
      for (let y = 0; y < 16; y++) {
        pc.px(0, y, y % 3 === 0 ? PALETTE.mistLight : PALETTE.mistDark, ox, oy);
      }
    }
    if (hasE) {
      for (let y = 0; y < 16; y++) {
        pc.px(15, y, y % 3 === 1 ? PALETTE.mistLight : PALETTE.mistDark, ox, oy);
      }
    }
  }
}

function drawEnvProps(pc) {
  const ol = PALETTE.bg;
  // Row 0 (y=0..15, 16x16 props)
  // 0: shell_a (0,0)
  pc.fill(5, 7, 6, 5, ol, 0, 0);
  pc.fill(6, 8, 4, 3, PALETTE.blossom, 0, 0);
  pc.fill(6, 8, 3, 2, PALETTE.white, 0, 0);
  pc.px(7, 10, PALETTE.amber, 0, 0);

  // 1: shell_b (16,0)
  pc.fill(5, 6, 5, 6, ol, 16, 0);
  pc.fill(6, 7, 3, 4, PALETTE.sandLight, 16, 0);
  pc.px(7, 7, PALETTE.white, 16, 0);
  pc.px(7, 9, PALETTE.sandShadow, 16, 0);

  // 2: ipomoea_a (32,0) — Ipomoea pes-caprae bilobed leaves & magenta flower
  pc.fill(2, 9, 4, 3, PALETTE.pineMid, 32, 0);
  pc.fill(3, 8, 3, 2, PALETTE.leafGreen, 32, 0);
  pc.fill(9, 10, 4, 3, PALETTE.pineMid, 32, 0);
  pc.fill(10, 9, 3, 2, PALETTE.healGreen, 32, 0);
  pc.fill(6, 4, 5, 5, ol, 32, 0);
  pc.fill(7, 5, 3, 3, PALETTE.plum, 32, 0);
  pc.px(8, 6, PALETTE.blossom, 32, 0);
  pc.px(8, 5, PALETTE.white, 32, 0);

  // 3: ipomoea_b (48,0)
  pc.fill(3, 10, 9, 3, PALETTE.pineMid, 48, 0);
  pc.fill(4, 9, 4, 2, PALETTE.healGreen, 48, 0);
  pc.fill(8, 5, 5, 4, ol, 48, 0);
  pc.fill(9, 6, 3, 2, PALETTE.blossom, 48, 0);
  pc.px(10, 6, PALETTE.gold, 48, 0);

  // 4: driftwood (64,0)
  pc.fill(1, 7, 14, 5, ol, 64, 0);
  pc.fill(2, 8, 12, 3, PALETTE.woodDark, 64, 0);
  pc.fill(2, 8, 10, 1, PALETTE.sandLight, 64, 0);
  pc.px(4, 9, PALETTE.mistMid, 64, 0);
  pc.px(11, 7, PALETTE.sandShadow, 64, 0);

  // 5: firework_crate (80,0)
  pc.fill(2, 4, 12, 11, ol, 80, 0);
  pc.fill(3, 5, 10, 9, PALETTE.woodDark, 80, 0);
  pc.fill(3, 5, 10, 2, PALETTE.sandShadow, 80, 0);
  pc.fill(4, 8, 8, 2, PALETTE.amber, 80, 0);
  pc.fill(4, 1, 3, 4, PALETTE.soulRed, 80, 0);
  pc.px(5, 1, PALETTE.gold, 80, 0);
  pc.fill(9, 1, 3, 4, PALETTE.seaBright, 80, 0);
  pc.px(10, 1, PALETTE.cyanGlow, 80, 0);

  // 6: hobbit_fence (96,0)
  pc.fill(1, 4, 14, 11, ol, 96, 0);
  pc.fill(2, 5, 3, 9, PALETTE.woodDark, 96, 0);
  pc.fill(11, 5, 3, 9, PALETTE.woodDark, 96, 0);
  pc.fill(2, 7, 12, 2, PALETTE.sandShadow, 96, 0);
  pc.fill(2, 11, 12, 2, PALETTE.sandShadow, 96, 0);
  pc.px(3, 5, PALETTE.sandWarm, 96, 0);
  pc.px(12, 5, PALETTE.sandWarm, 96, 0);

  // 7: pier_bollard (112,0)
  pc.fill(4, 3, 8, 12, ol, 112, 0);
  pc.fill(5, 4, 6, 10, PALETTE.bark, 112, 0);
  pc.fill(6, 5, 4, 8, PALETTE.woodDark, 112, 0);
  pc.fill(5, 4, 6, 2, PALETTE.amber, 112, 0);
  pc.px(7, 4, PALETTE.gold, 112, 0);
  pc.fill(5, 9, 6, 2, PALETTE.sandLight, 112, 0); // coiled mooring rope

  // Row 1 (y=16..31, 16x16 props)
  // 8: wildflower_a (0,16)
  pc.fill(4, 10, 8, 3, PALETTE.pineMid, 0, 16);
  pc.px(5, 8, PALETTE.white, 0, 16);
  pc.px(6, 8, PALETTE.gold, 0, 16);
  pc.px(10, 9, PALETTE.gold, 0, 16);
  pc.px(11, 9, PALETTE.white, 0, 16);

  // 9: wildflower_b (16,16)
  pc.fill(3, 9, 9, 4, PALETTE.leafGreen, 16, 16);
  pc.px(4, 7, PALETTE.cyanGlow, 16, 16);
  pc.px(8, 6, PALETTE.white, 16, 16);
  pc.px(11, 8, PALETTE.amber, 16, 16);

  // 10: rune_pebble (32,16)
  pc.fill(3, 5, 10, 9, ol, 32, 16);
  pc.fill(4, 6, 8, 7, PALETTE.slate, 32, 16);
  pc.fill(5, 6, 6, 2, PALETTE.mistMid, 32, 16);
  pc.px(7, 9, PALETTE.cyanGlow, 32, 16);
  pc.px(8, 10, PALETTE.cyanGlow, 32, 16);
  pc.px(9, 9, PALETTE.white, 32, 16);

  // 11: meadow_clover (48,16)
  pc.fill(4, 7, 8, 6, PALETTE.pineMid, 48, 16);
  pc.px(5, 8, PALETTE.healGreen, 48, 16);
  pc.px(7, 7, PALETTE.healGreen, 48, 16);
  pc.px(9, 9, PALETTE.healGreen, 48, 16);

  // 12: stage_cable (64,16)
  pc.fill(2, 11, 12, 3, ol, 64, 16);
  pc.fill(3, 12, 10, 1, PALETTE.plum, 64, 16);
  pc.px(12, 11, PALETTE.amber, 64, 16);

  // 13: velvet_petal (80,16)
  pc.px(4, 10, PALETTE.soulRed, 80, 16);
  pc.px(5, 10, PALETTE.blossom, 80, 16);
  pc.px(10, 7, PALETTE.gold, 80, 16);
  pc.px(11, 12, PALETTE.soulRed, 80, 16);

  // Row 2 (y=32..63, 16x32 tall props)
  // 14: lantern_post_a (0,32)
  pc.fill(6, 6, 4, 24, ol, 0, 32);
  pc.fill(7, 7, 2, 22, PALETTE.slate, 0, 32);
  pc.fill(4, 4, 8, 7, ol, 0, 32);
  pc.fill(5, 5, 6, 5, PALETTE.amber, 0, 32);
  pc.fill(6, 6, 4, 3, PALETTE.gold, 0, 32);
  pc.px(7, 7, PALETTE.white, 0, 32);
  pc.fill(4, 27, 8, 3, ol, 0, 32);
  pc.fill(5, 28, 6, 1, PALETTE.mistDark, 0, 32);

  // 15: lantern_post_b (16,32)
  pc.fill(6, 6, 4, 24, ol, 16, 32);
  pc.fill(7, 7, 2, 22, PALETTE.slate, 16, 32);
  pc.fill(4, 4, 8, 7, ol, 16, 32);
  pc.fill(5, 5, 6, 5, PALETTE.seaBright, 16, 32);
  pc.fill(6, 6, 4, 3, PALETTE.cyanGlow, 16, 32);
  pc.px(7, 7, PALETTE.white, 16, 32);
  pc.fill(4, 27, 8, 3, ol, 16, 32);
  pc.fill(5, 28, 6, 1, PALETTE.mistDark, 16, 32);

  // 16: stone_rune (32,32) — tapered carved Elven standing stone with ithildin Mellon mark
  pc.fill(5, 4, 6, 2, ol, 32, 32);
  pc.fill(4, 6, 8, 2, ol, 32, 32);
  pc.fill(3, 8, 10, 22, ol, 32, 32);
  pc.fill(5, 5, 6, 2, PALETTE.mistDark, 32, 32);
  pc.fill(4, 7, 8, 22, PALETTE.slate, 32, 32);
  pc.fill(5, 7, 6, 20, PALETTE.mistDark, 32, 32);
  pc.fill(6, 6, 4, 2, PALETTE.mistLight, 32, 32);
  pc.px(7, 12, PALETTE.cyanGlow, 32, 32);
  pc.px(8, 12, PALETTE.cyanGlow, 32, 32);
  pc.px(6, 14, PALETTE.seaBright, 32, 32);
  pc.px(9, 14, PALETTE.seaBright, 32, 32);
  pc.px(7, 16, PALETTE.white, 32, 32);
  pc.px(8, 16, PALETTE.white, 32, 32);
  pc.fill(4, 27, 8, 2, PALETTE.pineMid, 32, 32);

  // 17: verona_urn (48,32) — sculpted terracotta urn with rounded ivy & crimson rosebuds
  pc.fill(5, 16, 6, 12, ol, 48, 32);
  pc.fill(4, 18, 8, 7, ol, 48, 32);
  pc.fill(6, 17, 4, 10, PALETTE.terracotta, 48, 32);
  pc.fill(5, 19, 6, 5, PALETTE.terracotta, 48, 32);
  pc.fill(6, 19, 3, 4, PALETTE.terracottaLight, 48, 32);
  pc.fill(4, 15, 8, 2, PALETTE.mistLight, 48, 32);
  pc.fill(5, 9, 6, 6, ol, 48, 32);
  pc.fill(3, 11, 10, 4, ol, 48, 32);
  pc.fill(4, 11, 8, 3, PALETTE.leafGreen, 48, 32);
  pc.fill(5, 10, 6, 4, PALETTE.healGreen, 48, 32);
  pc.px(5, 11, PALETTE.soulRed, 48, 32);
  pc.px(9, 12, PALETTE.blossom, 48, 32);
  pc.px(7, 10, PALETTE.gold, 48, 32);

  // 18: coastal_palm_tuft (64,32) — arched palm fronds over curved trunk
  pc.fill(6, 12, 4, 17, ol, 64, 32);
  pc.fill(7, 13, 2, 15, PALETTE.woodDark, 64, 32);
  pc.px(7, 16, PALETTE.sandShadow, 64, 32);
  pc.px(7, 20, PALETTE.sandShadow, 64, 32);
  pc.fill(5, 5, 6, 5, ol, 64, 32);
  pc.fill(2, 7, 12, 4, ol, 64, 32);
  pc.fill(1, 9, 3, 3, ol, 64, 32);
  pc.fill(12, 9, 3, 3, ol, 64, 32);
  pc.fill(3, 7, 10, 3, PALETTE.pineMid, 64, 32);
  pc.fill(5, 6, 6, 2, PALETTE.leafGreen, 64, 32);
  pc.fill(2, 9, 3, 2, PALETTE.leafGreen, 64, 32);
  pc.fill(11, 9, 3, 2, PALETTE.leafGreen, 64, 32);
  pc.fill(6, 6, 4, 1, PALETTE.healGreen, 64, 32);

  // 19: mallorn_sapling (80,32) — slender silver trunk & rounded golden Mallorn crown
  pc.fill(6, 15, 4, 14, ol, 80, 32);
  pc.fill(7, 16, 2, 12, PALETTE.mistLight, 80, 32);
  pc.fill(4, 4, 8, 11, ol, 80, 32);
  pc.fill(2, 6, 12, 7, ol, 80, 32);
  pc.fill(3, 7, 10, 5, PALETTE.alertOrange, 80, 32);
  pc.fill(4, 5, 8, 8, PALETTE.amber, 80, 32);
  pc.fill(5, 5, 6, 4, PALETTE.gold, 80, 32);
  pc.px(7, 6, PALETTE.white, 80, 32);
}

const AUTOTILE_GROUPS = [
  'edge_shore_foam',
  'edge_shore_bio',
  'edge_grass_to_sand',
  'edge_meadow_to_stone',
  'edge_cliff_shadow',
  'edge_pier_timber',
  'edge_path_border',
  'edge_brook_bank',
];

export async function buildTilesets(context = {}) {
  const { tilesetPath, toIndexedWebp, resampleNearestCenter } = context;

  const floorCols = 16;
  const floorRows = 18 + AUTOTILE_GROUPS.length; // 26 rows
  const floorW = floorCols * 16; // 256
  const floorH = floorRows * 16; // 416
  const floor = new PixelCanvas(floorW, floorH);

  // Optional raw illustrated sheet extraction if provided by Nano Banana
  let sheetBuf = null;
  let sheetW = 0;
  let sheetH = 0;
  if (tilesetPath && fs.existsSync(tilesetPath)) {
    const { data, info } = await sharp(tilesetPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    sheetBuf = data;
    sheetW = info.width;
    sheetH = info.height;
  }

  // Slot mapping from Nano Banana 8x8 tileset_pixel_sheet.png (when present)
  // Note: '16' (mallorn_canopy) intentionally uses drawFloorTile()'s pixel-art Mallorn over green meadow
  // to avoid the bright yellow sky borders in sheet slots 56/57.
  const SHEET_SLOT_MAP = {
    '1': { variants: [6, 7, 6, 7] },
    '2': { variants: [8, 9, 10, 9] },
    '3': { variants: [11, 12, 11, 12], anim: [11, 12, 11, 12] },
    '4': { variants: [16, 17, 18, 19], anim: [16, 18, 17, 19], animBio: [20, 21, 22, 23] },
    '5': { variants: [24, 25, 24, 25] },
    '6': { variants: [26, 27, 26, 27] },
    '7': { variants: [28, 28, 28, 28], anim: [28, 28, 28, 28] },
    '8': { variants: [32, 33, 32, 33] },
    '9': { variants: [36, 37, 36, 37] },
    '10': { variants: [40, 41, 40, 41] },
    '11': { variants: [44, 45, 44, 45] },
    '12': { variants: [46, 47, 46, 47] },
    '13': { variants: [34, 35, 34, 35] },
    '14': { variants: [48, 49, 48, 49] },
    '15': { variants: [50, 51, 50, 51] },
    '18': { variants: [52, 53, 52, 53], anim: [52, 53, 52, 53] },
  };

  const tryBlitSheetSlot = (slotIdx, ox, oy) => {
    if (!sheetBuf || sheetW < 128 || sheetH < 128 || typeof resampleNearestCenter !== 'function') return;
    const cellW = Math.floor(sheetW / 8);
    const cellH = Math.floor(sheetH / 8);
    const sx = (slotIdx % 8) * cellW;
    const sy = Math.floor(slotIdx / 8) * cellH;
    const extracted = new Uint8Array(cellW * cellH * 4);
    for (let y = 0; y < cellH; y++) {
      for (let x = 0; x < cellW; x++) {
        const si = ((sy + y) * sheetW + (sx + x)) * 4;
        const di = (y * cellW + x) * 4;
        extracted[di] = sheetBuf[si];
        extracted[di + 1] = sheetBuf[si + 1];
        extracted[di + 2] = sheetBuf[si + 2];
        extracted[di + 3] = sheetBuf[si + 3];
      }
    }
    const snapped = resampleNearestCenter(extracted, cellW, cellH, 16, 16, { fit: 'cover' });
    let nonEmpty = 0;
    for (let i = 3; i < snapped.length; i += 4) if (snapped[i] > 0) nonEmpty++;
    if (nonEmpty > 200) {
      floor.blitFrom(snapped, 16, 16, 0, 0, ox, oy, 16, 16);
    }
  };

  const floorMeta = {};
  for (let tileId = 1; tileId <= 18; tileId++) {
    const row = tileId - 1;
    const slotCfg = SHEET_SLOT_MAP[String(tileId)];
    const variants = [];
    for (let v = 0; v < 4; v++) {
      const ox = v * 16;
      const oy = row * 16;
      drawFloorTile(floor, ox, oy, tileId, v, 0, false);
      if (slotCfg?.variants?.[v] !== undefined) {
        tryBlitSheetSlot(slotCfg.variants[v], ox, oy);
      }
      variants.push({ x: ox, y: oy, w: 16, h: 16 });
    }

    const animFrames = [];
    const animBioFrames = [];
    if (tileId === 3 || tileId === 4 || tileId === 7 || tileId === 18) {
      for (let f = 0; f < 4; f++) {
        const ox = (4 + f) * 16;
        const oy = row * 16;
        drawFloorTile(floor, ox, oy, tileId, f, f, false);
        if (slotCfg?.anim?.[f] !== undefined) {
          tryBlitSheetSlot(slotCfg.anim[f], ox, oy);
        }
        animFrames.push({ x: ox, y: oy, w: 16, h: 16 });
      }
      if (tileId === 3 || tileId === 4 || tileId === 7) {
        for (let f = 0; f < 4; f++) {
          const ox = (8 + f) * 16;
          const oy = row * 16;
          drawFloorTile(floor, ox, oy, tileId, f, f, true);
          if (slotCfg?.animBio?.[f] !== undefined) {
            tryBlitSheetSlot(slotCfg.animBio[f], ox, oy);
          }
          animBioFrames.push({ x: ox, y: oy, w: 16, h: 16 });
        }
      }
    }

    floorMeta[String(tileId)] = {
      variants,
      anim: animFrames.length ? animFrames : undefined,
      animBio: animBioFrames.length ? animBioFrames : undefined,
    };
  }

  const autotiles = {};
  for (let gi = 0; gi < AUTOTILE_GROUPS.length; gi++) {
    const groupName = AUTOTILE_GROUPS[gi];
    const row = 18 + gi;
    autotiles[groupName] = [];
    for (let mask = 0; mask < 16; mask++) {
      const ox = mask * 16;
      const oy = row * 16;
      drawAutotileMask(floor, ox, oy, groupName, mask);
      autotiles[groupName].push({ x: ox, y: oy, w: 16, h: 16 });
    }
  }

  // Props sheet (128x64)
  const propsW = 128;
  const propsH = 64;
  const props = new PixelCanvas(propsW, propsH);
  drawEnvProps(props);

  const propsMeta = {
    shell_a: { x: 0, y: 0, w: 16, h: 16 },
    shell_b: { x: 16, y: 0, w: 16, h: 16 },
    ipomoea_a: { x: 32, y: 0, w: 16, h: 16 },
    ipomoea_b: { x: 48, y: 0, w: 16, h: 16 },
    driftwood: { x: 64, y: 0, w: 16, h: 16 },
    firework_crate: { x: 80, y: 0, w: 16, h: 16 },
    hobbit_fence: { x: 96, y: 0, w: 16, h: 16 },
    pier_bollard: { x: 112, y: 0, w: 16, h: 16 },
    wildflower_a: { x: 0, y: 16, w: 16, h: 16 },
    wildflower_b: { x: 16, y: 16, w: 16, h: 16 },
    rune_pebble: { x: 32, y: 16, w: 16, h: 16 },
    meadow_clover: { x: 48, y: 16, w: 16, h: 16 },
    stage_cable: { x: 64, y: 16, w: 16, h: 16 },
    velvet_petal: { x: 80, y: 16, w: 16, h: 16 },
    lantern_post_a: { x: 0, y: 32, w: 16, h: 32 },
    lantern_post_b: { x: 16, y: 32, w: 16, h: 32 },
    stone_rune: { x: 32, y: 32, w: 16, h: 32 },
    verona_urn: { x: 48, y: 32, w: 16, h: 32 },
    coastal_palm_tuft: { x: 64, y: 32, w: 16, h: 32 },
    mallorn_sapling: { x: 80, y: 32, w: 16, h: 32 },
  };

  if (typeof toIndexedWebp === 'function') {
    await toIndexedWebp(floor.buf, floorW, floorH, 'public/assets/sprites/tileset_floor.webp', {
      binaryAlpha: true,
      anchorStrength: 0.4,
    });
    await toIndexedWebp(props.buf, propsW, propsH, 'public/assets/sprites/tileset_props.webp', {
      binaryAlpha: true,
      anchorStrength: 0.4,
    });
  } else {
    fs.mkdirSync('public/assets/sprites', { recursive: true });
    await sharp(Buffer.from(floor.buf), { raw: { width: floorW, height: floorH, channels: 4 } })
      .webp({ lossless: true, effort: 6 })
      .toFile('public/assets/sprites/tileset_floor.webp');
    await sharp(Buffer.from(props.buf), { raw: { width: propsW, height: propsH, channels: 4 } })
      .webp({ lossless: true, effort: 6 })
      .toFile('public/assets/sprites/tileset_props.webp');
  }

  fs.mkdirSync('src/generated', { recursive: true });
  fs.writeFileSync(
    'src/generated/tileset_meta.json',
    JSON.stringify(
      {
        floorWidth: floorW,
        floorHeight: floorH,
        propsWidth: propsW,
        propsHeight: propsH,
        tiles: floorMeta,
        autotiles,
        props: propsMeta,
      },
      null,
      2,
    ),
  );

  console.log(`✓ Built tileset_floor.webp (${floorW}x${floorH}) & tileset_props.webp (${propsW}x${propsH}) + tileset_meta.json`);

  // In fallback mode (no Nano Banana manifest yet), also upgrade characters_atlas.webp with true 4-dir Nathalia strides + LOTR sprites
  if (!context.manifest) {
    const nathModPath = path.resolve('scripts/lib/nathalia-sprites.mjs');
    if (fs.existsSync(nathModPath)) {
      const mod = await import('./nathalia-sprites.mjs');
      if (typeof mod.upgradeLegacyCharactersAtlas === 'function') {
        await mod.upgradeLegacyCharactersAtlas(context);
      }
    }
  }
}
