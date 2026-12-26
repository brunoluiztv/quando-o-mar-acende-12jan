import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PALETTE = JSON.parse(fs.readFileSync('assets-raw/palettes/endesga-32.json', 'utf8')).colors;

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const PALETTE_RGB = PALETTE.map(hexToRgb);
const PALETTE_SET = new Set(PALETTE_RGB.map(([r, g, b]) => `${r},${g},${b}`));

function nearestEndesga(r, g, b) {
  let best = PALETTE_RGB[0];
  let bestDist = Infinity;
  for (const c of PALETTE_RGB) {
    const dr = r - c[0];
    const dg = g - c[1];
    const db = b - c[2];
    const d = dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114;
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

async function quantizeFileToWebp(srcPath, outPath) {
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) {
      data[i] = 0;
      data[i + 1] = 0;
      data[i + 2] = 0;
      data[i + 3] = 0;
    } else {
      data[i + 3] = 255;
      const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
      if (!PALETTE_SET.has(key)) {
        const [nr, ng, nb] = nearestEndesga(data[i], data[i + 1], data[i + 2]);
        data[i] = nr;
        data[i + 1] = ng;
        data[i + 2] = nb;
      }
    }
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ lossless: true, effort: 6 })
    .toFile(outPath);
}

class PixelCanvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = new Uint8Array(w * h * 4);
  }
  px(x, y, hex, a = 255) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const [r, g, b] = typeof hex === 'string' ? hexToRgb(hex) : hex;
    const i = (yi * this.w + xi) * 4;
    this.buf[i] = r;
    this.buf[i + 1] = g;
    this.buf[i + 2] = b;
    this.buf[i + 3] = a;
  }
  rect(x, y, w, h, hex) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) this.px(x + dx, y + dy, hex);
    }
  }
  ellipse(cx, cy, rx, ry, hex) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / Math.max(rx, 0.5);
        const ny = (y - cy) / Math.max(ry, 0.5);
        if (nx * nx + ny * ny <= 1.0) this.px(x, y, hex);
      }
    }
  }
  line(x0, y0, x1, y1, hex) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.px(ix0, iy0, hex);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ix0 += sx; }
      if (e2 <= dx) { err += dx; iy0 += sy; }
    }
  }
  async saveWebp(outPath) {
    for (let i = 0; i < this.buf.length; i += 4) {
      if (this.buf[i + 3] < 128) {
        this.buf[i] = 0; this.buf[i + 1] = 0; this.buf[i + 2] = 0; this.buf[i + 3] = 0;
      } else {
        this.buf[i + 3] = 255;
        const key = `${this.buf[i]},${this.buf[i + 1]},${this.buf[i + 2]}`;
        if (!PALETTE_SET.has(key)) {
          const [nr, ng, nb] = nearestEndesga(this.buf[i], this.buf[i + 1], this.buf[i + 2]);
          this.buf[i] = nr; this.buf[i + 1] = ng; this.buf[i + 2] = nb;
        }
      }
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await sharp(Buffer.from(this.buf), { raw: { width: this.w, height: this.h, channels: 4 } })
      .webp({ lossless: true, effort: 6 })
      .toFile(outPath);
  }
}

function drawPortraitFrame(c, bgTop, bgMid, bgBot, borderAccent) {
  c.rect(0, 0, 64, 64, '#181425');
  c.rect(1, 1, 62, 62, borderAccent);
  c.rect(2, 2, 60, 60, '#181425');
  for (let y = 3; y < 61; y++) {
    const col = y < 22 ? bgTop : y < 42 ? bgMid : bgBot;
    c.rect(3, y, 58, 1, col);
  }
  // Subtle dithered atmospheric stars/bokeh
  for (let y = 5; y < 24; y += 5) {
    for (let x = 6; x < 58; x += 9) {
      if ((x + y) % 2 === 0) c.px(x, y, bgMid);
    }
  }
  // Ornate corner rivets
  for (const [cx, cy] of [[4, 4], [58, 4], [4, 58], [58, 58]]) {
    c.rect(cx, cy, 2, 2, borderAccent);
  }
}

function drawHumanPortrait(c, o) {
  drawPortraitFrame(c, o.bgTop || '#262b44', o.bgMid || '#3a4466', o.bgBot || '#181425', o.accent || '#feae34');

  // Back hair layer with multi-tone volume
  if (o.hairStyle === 'curly') {
    for (const [cx, cy, r] of [
      [17, 17, 6], [24, 11, 6], [32, 9, 6], [40, 11, 6], [47, 17, 6],
      [15, 25, 5], [49, 25, 5], [17, 32, 4], [47, 32, 4],
    ]) {
      c.ellipse(cx, cy, r, r, o.hairDark);
      c.ellipse(cx - 1, cy - 1, r - 2, r - 2, o.hairMain);
      c.px(cx - 2, cy - 2, o.hairHi || o.hairMain);
    }
  } else if (o.hairStyle === 'straight_long') {
    c.ellipse(32, 24, 16, 15, o.hairDark);
    c.rect(16, 22, 7, 34, o.hairDark);
    c.rect(41, 22, 7, 34, o.hairDark);
    c.rect(17, 22, 5, 32, o.hairMain);
    c.rect(42, 22, 5, 32, o.hairMain);
    c.line(19, 24, 19, 50, o.hairHi || o.hairMain);
    c.line(44, 24, 44, 50, o.hairHi || o.hairMain);
  } else if (o.hairStyle === 'pixie') {
    c.ellipse(32, 23, 14, 13, o.hairDark);
    c.ellipse(32, 21, 13, 10, o.hairMain);
    c.line(16, 22, 20, 16, o.hairMain);
    c.line(48, 22, 44, 16, o.hairMain);
  } else if (o.hairStyle === 'long_rugged') {
    c.ellipse(32, 25, 16, 16, o.hairDark);
    c.rect(16, 24, 6, 30, o.hairMain);
    c.rect(42, 24, 6, 30, o.hairMain);
  } else {
    c.ellipse(32, 24, 15, 14, o.hairDark);
    c.ellipse(32, 22, 13, 12, o.hairMain);
  }

  // Shoulders & Outfit
  c.ellipse(32, 58, 21, 13, o.outfitDark || '#181425');
  c.ellipse(32, 57, 19, 11, o.outfit);
  if (o.catHoodie) {
    // Bruno's red hoodie with black cat graphic + white drawstrings
    c.rect(24, 47, 16, 14, '#a22633');
    c.rect(25, 48, 14, 13, '#e43b44');
    c.ellipse(32, 56, 4, 4, '#181425');
    c.px(29, 52, '#181425'); c.px(35, 52, '#181425');
    c.px(30, 56, '#fee761'); c.px(34, 56, '#fee761');
    c.line(26, 46, 27, 54, '#ffffff');
    c.line(38, 46, 37, 54, '#ffffff');
  } else if (o.nathaliaTop) {
    // Casual indie summer top + strap of field satchel
    c.rect(23, 47, 18, 14, '#ead4aa');
    c.rect(27, 47, 10, 4, '#e8b796');
    c.line(18, 48, 29, 60, '#733e39');
    c.line(19, 48, 30, 60, '#b86f50');
  } else if (o.flannel) {
    c.rect(22, 47, 20, 14, '#a22633');
    for (let x = 24; x <= 40; x += 4) c.line(x, 47, x, 60, '#181425');
    for (let y = 50; y <= 58; y += 4) c.line(22, y, 42, y, '#181425');
  } else if (o.period) {
    c.rect(23, 47, 18, 14, o.outfit);
    c.rect(27, 46, 10, 5, '#ffffff');
    c.px(32, 50, '#feae34');
  } else if (o.guitarStrap) {
    c.line(20, 47, 36, 60, '#feae34');
    c.line(21, 47, 37, 60, '#733e39');
  }

  // Neck + Jaw Shading
  c.rect(28, 40, 8, 9, o.skinShadow);
  c.ellipse(32, 31, 11, 13, o.skinShadow);
  c.ellipse(32, 30, 10, 12, o.skin);
  // Subtle nose & cheek highlight
  c.px(32, 32, o.skinShadow);
  c.px(31, 29, o.skinHi || '#ffffff');

  // Front hair / bangs
  if (o.hairStyle === 'straight_long') {
    c.ellipse(32, 17, 12, 5, o.hairDark);
    c.ellipse(32, 16, 11, 4, o.hairMain);
    c.line(24, 15, 38, 15, o.hairHi || o.hairMain);
    // Straight side locks framing face
    c.rect(20, 18, 3, 18, o.hairMain);
    c.rect(41, 18, 3, 18, o.hairMain);
  } else if (o.hairStyle === 'curly') {
    for (const [cx, cy] of [[23, 18], [29, 16], [35, 16], [41, 18]]) {
      c.ellipse(cx, cy, 4, 3, o.hairMain);
      c.px(cx - 1, cy - 1, o.hairHi || o.hairMain);
    }
  } else if (o.hairStyle === 'pixie') {
    c.ellipse(32, 17, 11, 4, o.hairMain);
    c.line(26, 18, 22, 24, o.hairMain);
  } else {
    c.ellipse(32, 17, 11, 5, o.hairMain);
  }

  // Beard / Mustache
  if (o.fullBeard) {
    c.ellipse(32, 38, 10, 7, o.hairDark);
    c.ellipse(32, 37, 9, 5, o.hairMain);
    c.ellipse(32, 35, 6, 3, o.skin);
  } else if (o.mustache) {
    c.rect(27, 34, 10, 2, o.hairDark);
    c.px(26, 35, o.hairDark); c.px(37, 35, o.hairDark);
  }

  // Expressive Eyes
  const eyeY = 28;
  if (o.expr === 'rindo' || o.expr === 'ronronando') {
    c.line(25, eyeY, 29, eyeY - 1, '#181425');
    c.line(35, eyeY - 1, 39, eyeY, '#181425');
  } else if (o.expr === 'susto_pulo') {
    c.rect(24, 25, 5, 5, '#ffffff');
    c.rect(35, 25, 5, 5, '#ffffff');
    c.rect(26, 27, 2, 2, '#181425');
    c.rect(37, 27, 2, 2, '#181425');
  } else {
    c.rect(25, eyeY - 1, 4, 3, '#ffffff');
    c.rect(35, eyeY - 1, 4, 3, '#ffffff');
    c.rect(26, eyeY - 1, 2, 3, o.eyeCol || '#181425');
    c.rect(36, eyeY - 1, 2, 3, o.eyeCol || '#181425');
    c.px(26, eyeY - 1, '#ffffff');
    c.px(36, eyeY - 1, '#ffffff');
    if (o.expr === 'derretida') {
      c.px(27, eyeY + 1, '#fee761');
      c.px(37, eyeY + 1, '#fee761');
    }
  }

  // Eyebrows
  if (o.expr === 'desconfiado' || o.expr === 'ironica') {
    c.line(24, 24, 29, 25, '#181425');
    c.line(35, 24, 40, 23, '#181425');
  } else {
    c.line(25, 24, 29, 24, '#181425');
    c.line(35, 24, 39, 24, '#181425');
  }

  // Glasses (Bruno)
  if (o.glasses) {
    c.rect(23, 25, 8, 6, '#181425');
    c.rect(33, 25, 8, 6, '#181425');
    c.rect(24, 26, 6, 4, o.skin);
    c.rect(34, 26, 6, 4, o.skin);
    if (o.expr === 'rindo') {
      c.line(25, 28, 29, 27, '#181425');
      c.line(35, 27, 39, 28, '#181425');
    } else if (o.expr === 'susto_pulo') {
      c.rect(24, 26, 6, 4, '#ffffff');
      c.rect(34, 26, 6, 4, '#ffffff');
      c.rect(26, 27, 2, 2, '#181425');
      c.rect(36, 27, 2, 2, '#181425');
    } else {
      c.rect(25, 27, 4, 2, '#ffffff');
      c.rect(35, 27, 4, 2, '#ffffff');
      c.rect(26, 27, 2, 2, '#181425');
      c.rect(36, 27, 2, 2, '#181425');
      c.px(26, 27, '#ffffff');
      c.px(36, 27, '#ffffff');
    }
    c.line(31, 27, 33, 27, '#181425');
  }

  // Mouth & Blush
  if (o.expr === 'susto_pulo') {
    c.ellipse(32, 37, 3, 3, '#181425');
  } else if (o.expr === 'rindo' || o.expr === 'sorrindo' || o.expr === 'emocionado' || o.expr === 'derretida') {
    c.line(29, 36, 35, 36, '#181425');
    c.px(28, 35, '#181425'); c.px(36, 35, '#181425');
    if (o.expr === 'rindo') c.rect(30, 37, 4, 2, '#ffffff');
  } else if (o.expr === 'ironica') {
    c.line(29, 36, 35, 35, '#181425');
  } else {
    c.line(29, 36, 34, 36, '#733e39');
  }

  if (o.expr === 'derretida' || o.expr === 'emocionado' || o.expr === 'sorrindo') {
    c.rect(22, 31, 3, 2, '#f6757a');
    c.rect(39, 31, 3, 2, '#f6757a');
  }

  // Props (micropipette for cientista)
  if (o.expr === 'cientista') {
    c.line(48, 34, 48, 56, '#c0cbdc');
    c.rect(46, 32, 4, 5, '#0099db');
    c.px(48, 57, '#2ce8f5');
  }
}

function drawOwlPortrait(c, kind, expr) {
  drawPortraitFrame(c, '#193c3e', '#262b44', '#181425', '#fee761');
  if (kind === 'ezylryb') {
    // Old ruffled Whiskered Screech Owl: gray-brown plumage, ear tufts, whiskers, battle scar
    c.ellipse(32, 50, 17, 14, '#3a4466');
    c.ellipse(32, 51, 12, 12, '#5a6988');
    c.ellipse(32, 28, 14, 13, '#5a6988');
    // Ear tufts
    c.line(18, 22, 14, 11, '#3a4466');
    c.line(19, 22, 16, 13, '#8b9bb4');
    c.line(46, 22, 50, 11, '#3a4466');
    c.line(45, 22, 48, 13, '#8b9bb4');
    // Tarnished helmet with seal
    c.ellipse(32, 17, 12, 6, '#8b9bb4');
    c.rect(30, 12, 4, 4, '#feae34');
    // Whiskers & scar
    c.line(20, 32, 13, 31, '#c0cbdc');
    c.line(20, 34, 14, 35, '#c0cbdc');
    c.line(44, 32, 51, 31, '#c0cbdc');
    c.line(44, 34, 50, 35, '#c0cbdc');
    c.line(23, 23, 29, 31, '#a22633'); // scar across left eye
    c.rect(25, 26, 3, 2, '#181425'); // closed scarred eye
    c.ellipse(38, 27, 3, 3, '#fee761'); // sharp golden right eye
    c.px(38, 27, '#181425');
    c.rect(30, 31, 4, 3, '#b86f50');
    return;
  }
  if (kind === 'gylfie') {
    // Tiny cute Elf Owl
    c.ellipse(32, 48, 13, 12, '#733e39');
    c.ellipse(32, 50, 9, 10, '#ead4aa');
    c.ellipse(32, 31, 12, 11, '#b86f50');
    c.ellipse(26, 30, 4, 4, '#fee761');
    c.ellipse(38, 30, 4, 4, '#fee761');
    c.rect(25, 29, 2, 2, '#181425');
    c.rect(37, 29, 2, 2, '#181425');
    c.line(22, 25, 28, 26, '#ffffff');
    c.line(36, 26, 42, 25, '#ffffff');
    c.rect(31, 33, 2, 3, '#feae34');
    return;
  }
  if (kind === 'rowlet') {
    // Round Pokémon Rowlet with green leaf bow-tie
    c.ellipse(32, 36, 17, 17, '#ead4aa');
    c.ellipse(32, 43, 14, 11, '#ffffff');
    c.ellipse(27, 30, 6, 6, '#ffffff');
    c.ellipse(37, 30, 6, 6, '#ffffff');
    c.rect(25, 29, 3, 3, '#181425');
    c.rect(36, 29, 3, 3, '#181425');
    c.px(25, 29, '#ffffff'); c.px(36, 29, '#ffffff');
    c.rect(30, 32, 4, 3, '#f77622');
    // Green leaf bow-tie
    c.ellipse(27, 42, 5, 3, '#63c74d');
    c.ellipse(37, 42, 5, 3, '#63c74d');
    c.rect(31, 41, 2, 3, '#3e8948');
    return;
  }
  // Soren (Tyto alba Barn Owl)
  c.ellipse(32, 50, 18, 15, '#b86f50');
  c.ellipse(32, 51, 13, 13, '#ffffff');
  c.ellipse(32, 28, 15, 14, '#e4a672');
  // Heart-shaped Barn Owl facial disc
  c.ellipse(27, 29, 7, 8, '#ffffff');
  c.ellipse(37, 29, 7, 8, '#ffffff');
  c.ellipse(32, 33, 5, 5, '#ead4aa');
  if (expr !== 'sem_elmo') {
    c.ellipse(32, 18, 14, 7, '#8b9bb4');
    c.ellipse(32, 16, 12, 5, '#c0cbdc');
    c.rect(30, 11, 4, 13, '#feae34');
    c.rect(31, 11, 2, 13, '#fee761');
  }
  if (expr === 'feliz' || expr === 'sem_elmo') {
    c.line(24, 29, 28, 27, '#181425');
    c.line(36, 27, 40, 29, '#181425');
  } else {
    c.rect(25, 27, 4, 4, '#181425');
    c.rect(35, 27, 4, 4, '#181425');
    c.px(26, 28, '#fee761'); c.px(36, 28, '#fee761');
  }
  c.rect(31, 32, 2, 3, '#f77622');
  if (expr === 'sem_elmo') {
    c.px(48, 18, '#f6757a'); c.px(50, 18, '#f6757a');
    c.rect(48, 19, 3, 2, '#f6757a');
  }
}

function drawMollyPortrait(c, expr) {
  drawPortraitFrame(c, '#262b44', '#3a4466', '#181425', '#fee761');
  for (let i = 0; i < 9; i++) {
    c.line(17, 25 - i, 26 - i, 25, '#181425');
    c.line(47, 25 - i, 38 + i, 25, '#181425');
  }
  c.px(21, 21, '#b55088'); c.px(43, 21, '#b55088');
  c.ellipse(32, 51, 14, 13, '#181425');
  c.ellipse(32, 32, 14, 12, '#181425');
  c.ellipse(32, 29, 11, 9, '#262b44');
  if (expr === 'ronronando') {
    c.line(23, 30, 28, 29, '#fee761');
    c.line(36, 29, 41, 30, '#fee761');
  } else {
    c.ellipse(26, 30, 4, 3, '#fee761');
    c.ellipse(38, 30, 4, 3, '#fee761');
    c.rect(26, 28, 1, 5, '#181425');
    c.rect(38, 28, 1, 5, '#181425');
    c.px(25, 29, '#ffffff'); c.px(37, 29, '#ffffff');
  }
  c.px(32, 34, '#f6757a');
  c.line(13, 33, 21, 34, '#c0cbdc');
  c.line(14, 36, 21, 36, '#8b9bb4');
  c.line(43, 34, 51, 33, '#c0cbdc');
  c.line(43, 36, 50, 36, '#8b9bb4');
  c.rect(27, 43, 10, 3, '#e43b44');
  c.rect(31, 43, 2, 3, '#fee761');
}

function drawCutscene1() {
  const c = new PixelCanvas(240, 160);
  for (let y = 0; y < 96; y++) {
    c.rect(0, y, 240, 1, y < 28 ? '#181425' : y < 58 ? '#262b44' : '#3a4466');
  }
  c.ellipse(190, 26, 13, 13, '#ead4aa');
  c.ellipse(188, 25, 11, 11, '#ffffff');
  for (const [sx, sy] of [[24, 15], [64, 22], [118, 12], [150, 24], [220, 18]]) c.px(sx, sy, '#c0cbdc');
  // La Push Sea Stacks & layered pine silhouettes
  c.rect(18, 44, 28, 52, '#262b44');
  c.rect(48, 56, 20, 40, '#193c3e');
  for (let t = 0; t < 6; t++) {
    const tx = 8 + t * 16;
    for (let h = 0; h < 44; h++) {
      const w = Math.floor(h / 4) + 1;
      c.rect(tx - w, 52 + h, w * 2, 1, t % 2 === 0 ? '#193c3e' : '#265c42');
    }
  }
  // Bioluminescent tide waves
  c.rect(0, 94, 240, 30, '#124e89');
  for (let x = 0; x < 240; x += 6) {
    c.rect(x, 100 + (x % 3), 5, 2, '#0099db');
    c.rect(x + 2, 112 + ((x + 1) % 3), 6, 2, '#2ce8f5');
  }
  c.rect(0, 122, 240, 38, '#3a4466');
  c.rect(0, 122, 240, 3, '#2ce8f5');
  // Driftwood & Treaty Line signpost
  c.rect(144, 116, 54, 7, '#733e39');
  c.rect(16, 104, 4, 22, '#733e39');
  c.rect(6, 94, 26, 11, '#ead4aa');
  // Nathália (straight dark-brown hair) + Soren on driftwood
  c.rect(112, 106, 10, 18, '#ead4aa');
  c.rect(113, 124, 3, 10, '#262b44');
  c.rect(118, 124, 3, 10, '#262b44');
  c.rect(112, 95, 10, 12, '#3e2731');
  c.rect(114, 97, 6, 5, '#e8b796');
  c.ellipse(166, 108, 6, 8, '#e4a672');
  c.ellipse(166, 110, 4, 6, '#ffffff');
  c.rect(162, 99, 8, 4, '#c0cbdc');
  return c;
}

function drawCutscene2() {
  const c = new PixelCanvas(240, 160);
  c.rect(0, 0, 240, 160, '#181425');
  c.rect(0, 82, 240, 38, '#124e89');
  c.rect(0, 120, 240, 40, '#262b44');
  c.rect(24, 32, 192, 90, '#262b44');
  c.rect(30, 38, 180, 78, '#181425');
  for (let x = 34; x <= 204; x += 28) {
    c.rect(x, 32, 6, 90, '#3a4466');
    c.ellipse(x + 3, 42, 5, 5, '#feae34');
    c.ellipse(x + 3, 42, 2, 2, '#fee761');
  }
  c.rect(36, 38, 18, 34, '#68386c');
  c.rect(186, 38, 18, 34, '#68386c');
  c.rect(58, 74, 124, 4, '#5a6988');
  c.rect(86, 56, 8, 18, '#a22633'); c.ellipse(90, 52, 4, 4, '#e8b796');
  c.rect(144, 56, 8, 18, '#b55088'); c.ellipse(148, 52, 4, 4, '#e8b796');
  c.rect(70, 114, 100, 10, '#733e39');
  c.rect(114, 103, 12, 11, '#feae34');
  c.rect(80, 96, 7, 18, '#0099db');
  c.rect(94, 96, 7, 18, '#a22633');
  c.rect(136, 96, 7, 18, '#68386c');
  c.rect(40, 112, 7, 4, '#63c74d');
  c.rect(47, 108, 6, 5, '#ffffff');
  c.rect(47, 108, 6, 1, '#181425');
  return c;
}

function drawCutscene3() {
  const c = new PixelCanvas(240, 160);
  c.rect(0, 0, 240, 92, '#181425');
  for (let x = 10; x < 235; x += 17) {
    c.px(x, (x * 7) % 58 + 6, '#fee761');
    c.px(x + 6, (x * 11) % 62 + 4, '#ffffff');
  }
  c.rect(0, 92, 240, 32, '#124e89');
  for (let x = 0; x < 240; x += 5) c.rect(x, 98 + (x % 4), 4, 2, '#2ce8f5');
  c.rect(18, 116, 204, 44, '#733e39');
  for (let x = 18; x < 222; x += 16) c.line(x, 116, x, 160, '#3e2731');
  c.line(16, 26, 224, 26, '#5a6988');
  for (let x = 24; x <= 216; x += 24) {
    c.ellipse(x, 31, 3, 4, '#feae34');
    c.px(x, 31, '#fee761');
  }
  for (const fx of [26, 40, 54, 186, 200, 214]) {
    c.rect(fx, 100, 6, 16, '#262b44');
    c.ellipse(fx + 3, 96, 3, 3, '#3a4466');
    c.ellipse(fx + 7, 105, 2, 3, '#fee761');
  }
  for (const [gx, gy, boxCol, ribCol] of [
    [66, 126, '#e43b44', '#fee761'],
    [80, 130, '#0099db', '#ffffff'],
    [152, 126, '#63c74d', '#fee761'],
    [168, 129, '#b55088', '#ead4aa'],
  ]) {
    c.rect(gx, gy, 11, 10, boxCol);
    c.rect(gx + 5, gy, 2, 10, ribCol);
    c.rect(gx, gy + 4, 11, 2, ribCol);
  }
  c.rect(112, 126, 16, 12, '#ead4aa');
  c.rect(115, 119, 10, 7, '#f6757a');
  c.px(117, 117, '#fee761'); c.px(120, 116, '#fee761'); c.px(123, 117, '#fee761');
  // Bruno (curly hair, glasses, beard, red cat hoodie, black pants, red All Stars)
  c.rect(96, 98, 10, 14, '#e43b44');
  c.rect(99, 103, 4, 4, '#181425');
  c.rect(97, 112, 3, 8, '#181425');
  c.rect(102, 112, 3, 8, '#181425');
  c.rect(96, 120, 4, 2, '#e43b44'); c.px(99, 120, '#ffffff');
  c.rect(102, 120, 4, 2, '#e43b44'); c.px(105, 120, '#ffffff');
  c.ellipse(101, 92, 5, 5, '#3e2731');
  c.rect(98, 90, 6, 4, '#e8b796');
  c.px(99, 91, '#181425'); c.px(102, 91, '#181425');
  // Molly on gift
  c.rect(84, 123, 7, 6, '#181425');
  c.px(85, 121, '#181425'); c.px(89, 121, '#181425');
  c.px(86, 124, '#fee761'); c.px(89, 124, '#fee761');
  c.ellipse(138, 108, 5, 7, '#e4a672');
  c.ellipse(138, 110, 3, 5, '#ffffff');
  return c;
}

async function main() {
  // 1. Export real hand-pixelled CC0 NinjaAdventure tilesets quantized strictly to Endesga 32
  await quantizeFileToWebp('assets-raw/tmp/NinjaAdventure/content/map/tileset_floor.png', 'public/assets/sprites/tileset_floor.webp');
  await quantizeFileToWebp('assets-raw/tmp/NinjaAdventure/content/map/tileset_animated.png', 'public/assets/sprites/tileset_animated.webp');
  await quantizeFileToWebp('assets-raw/tmp/NinjaAdventure/content/map/tileset_village_abandoned.png', 'public/assets/sprites/tileset_props.webp');
  await quantizeFileToWebp('assets-raw/tmp/NinjaAdventure/content/destroyable/grass.png', 'public/assets/sprites/prop_grass.webp');

  // 2. Cutscenes (240x160)
  await drawCutscene1().saveWebp('public/assets/cutscenes/lapush_quorum.webp');
  await drawCutscene2().saveWebp('public/assets/cutscenes/belle_epoque.webp');
  await drawCutscene3().saveWebp('public/assets/cutscenes/pier_12jan.webp');

  // 3. Individual Shaded 64x64 Character Portraits
  const pSpecs = [
    ['nathalia_ironica', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#ead4aa', nathaliaTop: true, expr: 'ironica' })],
    ['nathalia_derretida', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#ead4aa', nathaliaTop: true, expr: 'derretida' })],
    ['nathalia_cientista', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#ead4aa', nathaliaTop: true, expr: 'cientista' })],
    ['nathalia_emocionada', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#ead4aa', nathaliaTop: true, expr: 'emocionada' })],

    ['bruno_sorrindo', (c) => drawHumanPortrait(c, { hairStyle: 'curly', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, fullBeard: true, glasses: true, expr: 'sorrindo' })],
    ['bruno_emocionado', (c) => drawHumanPortrait(c, { hairStyle: 'curly', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, fullBeard: true, glasses: true, expr: 'emocionado' })],
    ['bruno_susto_pulo', (c) => drawHumanPortrait(c, { hairStyle: 'curly', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, fullBeard: true, glasses: true, expr: 'susto_pulo' })],
    ['bruno_rindo', (c) => drawHumanPortrait(c, { hairStyle: 'curly', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, fullBeard: true, glasses: true, expr: 'rindo' })],
    ['bruno_desconfiado', (c) => drawHumanPortrait(c, { hairStyle: 'curly', hairMain: '#3e2731', hairDark: '#181425', hairHi: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, fullBeard: true, glasses: true, expr: 'desconfiado' })],

    ['molly_curiosa', (c) => drawMollyPortrait(c, 'curiosa')],
    ['molly_ronronando', (c) => drawMollyPortrait(c, 'ronronando')],

    ['soren_solene', (c) => drawOwlPortrait(c, 'soren', 'solene')],
    ['soren_feliz', (c) => drawOwlPortrait(c, 'soren', 'feliz')],
    ['soren_sem_elmo', (c) => drawOwlPortrait(c, 'soren', 'sem_elmo')],
    ['ezylryb_sabio', (c) => drawOwlPortrait(c, 'ezylryb', 'sabio')],
    ['gylfie_estrelas', (c) => drawOwlPortrait(c, 'gylfie', 'estrelas')],
    ['rowlet_fofo', (c) => drawOwlPortrait(c, 'rowlet', 'fofo')],

    ['bella_ironica', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#265c42', expr: 'ironica', bgTop: '#3a4466', accent: '#c0cbdc' })],
    ['edward_treaty', (c) => drawHumanPortrait(c, { hairMain: '#b86f50', hairDark: '#733e39', skin: '#ffffff', skinShadow: '#c0cbdc', outfit: '#3a4466', expr: 'sorrindo', bgTop: '#262b44', accent: '#c0cbdc' })],
    ['jacob_fogueira', (c) => drawHumanPortrait(c, { hairStyle: 'long_rugged', hairMain: '#181425', hairDark: '#181425', skin: '#e4a672', skinShadow: '#b86f50', outfit: '#733e39', expr: 'sorrindo', bgTop: '#3a4466', accent: '#f77622' })],
    ['alice_visao', (c) => drawHumanPortrait(c, { hairStyle: 'pixie', hairMain: '#181425', hairDark: '#181425', skin: '#ffffff', skinShadow: '#c0cbdc', outfit: '#b55088', expr: 'sorrindo', bgTop: '#262b44', accent: '#feae34' })],
    ['charlie_pai', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#a22633', flannel: true, mustache: true, expr: 'sorrindo', bgTop: '#193c3e', accent: '#c0cbdc' })],

    ['julieta_afiada', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#733e39', hairDark: '#3e2731', skin: '#e8b796', skinShadow: '#c28569', outfit: '#b55088', period: true, expr: 'ironica', bgTop: '#68386c', accent: '#feae34' })],
    ['romeu_teatral', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#a22633', period: true, expr: 'emocionado', bgTop: '#68386c', accent: '#feae34' })],
    ['mercuccio_sagaz', (c) => drawHumanPortrait(c, { hairMain: '#b86f50', hairDark: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#feae34', period: true, expr: 'rindo', bgTop: '#3a4466', accent: '#fee761' })],
    ['astra_poa', (c) => drawHumanPortrait(c, { hairStyle: 'curly', hairMain: '#181425', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#0099db', guitarStrap: true, expr: 'sorrindo', bgTop: '#124e89', accent: '#2ce8f5' })],
    ['warpaint_emily', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#b86f50', hairDark: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#68386c', guitarStrap: true, expr: 'emocionado', bgTop: '#262b44', accent: '#b55088' })],
    ['warpaint_jennylee', (c) => drawHumanPortrait(c, { hairStyle: 'straight_long', hairMain: '#181425', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#262b44', guitarStrap: true, expr: 'sorrindo', bgTop: '#181425', accent: '#2ce8f5' })],
  ];

  for (const [name, fn] of pSpecs) {
    const pc = new PixelCanvas(64, 64);
    fn(pc);
    await pc.saveWebp(`public/assets/portraits/${name}.webp`);
  }

  // 4. Battle sprites (96x96)
  const sorenBattle = new PixelCanvas(96, 96);
  sorenBattle.ellipse(48, 56, 22, 26, '#e4a672');
  sorenBattle.ellipse(48, 58, 15, 22, '#ffffff');
  sorenBattle.ellipse(22, 54, 10, 18, '#b86f50');
  sorenBattle.ellipse(74, 54, 10, 18, '#b86f50');
  sorenBattle.ellipse(48, 28, 16, 15, '#e4a672');
  sorenBattle.ellipse(42, 29, 7, 8, '#ffffff');
  sorenBattle.ellipse(54, 29, 7, 8, '#ffffff');
  sorenBattle.rect(34, 14, 28, 9, '#c0cbdc');
  sorenBattle.rect(45, 11, 6, 12, '#feae34');
  sorenBattle.rect(40, 27, 4, 4, '#181425');
  sorenBattle.rect(52, 27, 4, 4, '#181425');
  sorenBattle.px(41, 28, '#fee761'); sorenBattle.px(53, 28, '#fee761');
  sorenBattle.rect(46, 32, 4, 3, '#f77622');
  await sorenBattle.saveWebp('public/assets/sprites/battle_soren.webp');

  const balconyBattle = new PixelCanvas(96, 96);
  balconyBattle.rect(12, 66, 72, 6, '#5a6988');
  balconyBattle.rect(16, 72, 64, 16, '#3a4466');
  balconyBattle.rect(26, 40, 14, 26, '#a22633');
  balconyBattle.ellipse(33, 30, 8, 9, '#e8b796');
  balconyBattle.rect(56, 40, 14, 26, '#b55088');
  balconyBattle.ellipse(63, 30, 8, 9, '#e8b796');
  await balconyBattle.saveWebp('public/assets/sprites/battle_balcony.webp');

  const cakeBattle = new PixelCanvas(96, 96);
  cakeBattle.ellipse(48, 76, 30, 10, '#c0cbdc');
  cakeBattle.rect(22, 54, 52, 22, '#ead4aa');
  cakeBattle.rect(22, 54, 52, 6, '#f6757a');
  cakeBattle.rect(28, 36, 40, 18, '#ffffff');
  cakeBattle.rect(28, 36, 40, 5, '#2ce8f5');
  for (const cx of [34, 43, 52, 61]) {
    cakeBattle.rect(cx, 24, 3, 12, '#feae34');
    cakeBattle.ellipse(cx + 1, 20, 2, 3, '#fee761');
  }
  cakeBattle.rect(38, 44, 4, 4, '#181425');
  cakeBattle.rect(54, 44, 4, 4, '#181425');
  cakeBattle.line(44, 50, 52, 50, '#181425');
  await cakeBattle.saveWebp('public/assets/sprites/battle_cake.webp');

  console.log(`✓ Built CC0 quantized tilesets + ${pSpecs.length} individual shaded 64x64 portraits`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
