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
      for (let dx = 0; dx < w; dx++) {
        this.px(x + dx, y + dy, hex);
      }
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
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }
  outline(outlineHex = '#181425') {
    const copy = new Uint8Array(this.buf);
    const [or, og, ob] = hexToRgb(outlineHex);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const i = (y * this.w + x) * 4;
        if (copy[i + 3] > 0) continue;
        let hasNeighbor = false;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < this.w && ny < this.h) {
            if (copy[(ny * this.w + nx) * 4 + 3] > 0) {
              hasNeighbor = true;
              break;
            }
          }
        }
        if (hasNeighbor) {
          this.buf[i] = or;
          this.buf[i + 1] = og;
          this.buf[i + 2] = ob;
          this.buf[i + 3] = 255;
        }
      }
    }
  }
  async saveWebp(outPath) {
    // Enforce Endesga 32 on every opaque pixel
    for (let i = 0; i < this.buf.length; i += 4) {
      if (this.buf[i + 3] < 128) {
        this.buf[i] = 0;
        this.buf[i + 1] = 0;
        this.buf[i + 2] = 0;
        this.buf[i + 3] = 0;
      } else {
        this.buf[i + 3] = 255;
        const key = `${this.buf[i]},${this.buf[i + 1]},${this.buf[i + 2]}`;
        if (!PALETTE_SET.has(key)) {
          const [nr, ng, nb] = nearestEndesga(this.buf[i], this.buf[i + 1], this.buf[i + 2]);
          this.buf[i] = nr;
          this.buf[i + 1] = ng;
          this.buf[i + 2] = nb;
        }
      }
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await sharp(Buffer.from(this.buf), {
      raw: { width: this.w, height: this.h, channels: 4 },
    })
      .webp({ lossless: true, effort: 6 })
      .toFile(outPath);
  }
}

function drawPortraitBase(c, bgTop, bgBot, accent) {
  c.rect(0, 0, 64, 64, '#181425');
  c.rect(2, 2, 60, 60, '#262b44');
  for (let y = 4; y < 60; y++) {
    c.rect(4, y, 56, 1, y < 34 ? bgTop : bgBot);
  }
  // Corner Belle Époque filigree
  for (const [cx, cy] of [[6, 6], [56, 6], [6, 56], [56, 56]]) {
    c.rect(cx, cy, 2, 2, accent);
  }
}

function drawHumanPortrait(c, opts) {
  drawPortraitBase(c, opts.bgTop || '#262b44', opts.bgBot || '#181425', opts.accent || '#feae34');
  // Hair back
  c.ellipse(32, 26, 16, 17, opts.hairDark);
  if (opts.curly) {
    for (const [cx, cy] of [[18, 17], [24, 12], [32, 10], [40, 12], [46, 17], [16, 24], [48, 24]]) {
      c.ellipse(cx, cy, 5, 5, opts.hairMain);
    }
  } else {
    c.ellipse(32, 28, 15, 18, opts.hairMain);
  }
  // Shoulders / outfit
  c.ellipse(32, 57, 20, 13, opts.outfit);
  if (opts.catHoodie) {
    // Red hoodie with cute black cat silhouette & yellow eyes on chest
    c.rect(25, 48, 14, 12, '#a22633');
    c.ellipse(32, 55, 4, 4, '#181425');
    c.px(29, 51, '#181425'); c.px(35, 51, '#181425');
    c.px(30, 55, '#fee761'); c.px(34, 55, '#fee761');
    c.line(26, 46, 28, 53, '#ead4aa');
    c.line(38, 46, 36, 53, '#ead4aa');
  } else if (opts.linenTop) {
    c.rect(24, 47, 16, 13, '#ead4aa');
    c.rect(27, 48, 10, 11, '#c0cbdc');
    c.px(29, 50, '#2ce8f5');
  } else if (opts.periodCollar) {
    c.rect(24, 47, 16, 13, opts.outfitDark || '#3a4466');
    c.rect(27, 46, 10, 5, '#ead4aa');
  }
  // Neck & Face
  c.rect(28, 40, 8, 9, opts.skinShadow);
  c.ellipse(32, 30, 11, 13, opts.skin);
  // Hair bangs
  if (opts.curly) {
    for (const [cx, cy] of [[24, 18], [30, 17], [36, 17], [41, 19]]) {
      c.ellipse(cx, cy, 4, 3, opts.hairMain);
    }
  } else {
    c.ellipse(32, 18, 11, 5, opts.hairMain);
    c.ellipse(22, 26, 3, 9, opts.hairMain);
    c.ellipse(42, 26, 3, 9, opts.hairMain);
  }
  // Full beard (Bruno)
  if (opts.beard) {
    c.ellipse(32, 38, 10, 7, opts.hairDark);
    c.ellipse(32, 36, 9, 5, opts.hairMain);
    c.ellipse(32, 34, 6, 3, opts.skin);
  }
  // Eyes
  const blink = opts.expr === 'blink' || opts.expr === 'rindo';
  if (blink) {
    c.line(25, 29, 29, 29, '#181425');
    c.line(35, 29, 39, 29, '#181425');
  } else if (opts.expr === 'susto_pulo') {
    c.rect(25, 26, 4, 5, '#ffffff');
    c.rect(35, 26, 4, 5, '#ffffff');
    c.rect(26, 28, 2, 2, '#181425');
    c.rect(36, 28, 2, 2, '#181425');
  } else {
    c.rect(26, 27, 3, 3, '#181425');
    c.rect(36, 27, 3, 3, '#181425');
    c.px(26, 27, '#ffffff');
    c.px(36, 27, '#ffffff');
  }
  // Glasses (Bruno)
  if (opts.glasses) {
    c.rect(24, 25, 7, 6, '#181425');
    c.rect(34, 25, 7, 6, '#181425');
    c.rect(25, 26, 5, 4, opts.skin);
    c.rect(35, 26, 5, 4, opts.skin);
    if (blink) {
      c.line(25, 28, 29, 28, '#181425');
      c.line(35, 28, 39, 28, '#181425');
    } else if (opts.expr === 'susto_pulo') {
      c.rect(25, 26, 5, 4, '#ffffff');
      c.rect(35, 26, 5, 4, '#ffffff');
      c.rect(27, 27, 2, 2, '#181425');
      c.rect(37, 27, 2, 2, '#181425');
    } else {
      c.rect(26, 27, 3, 3, '#181425');
      c.rect(36, 27, 3, 3, '#181425');
      c.px(26, 27, '#ffffff');
      c.px(36, 27, '#ffffff');
    }
    c.line(31, 27, 34, 27, '#181425');
  }
  // Mouth
  if (opts.expr === 'susto_pulo') {
    c.ellipse(32, 37, 3, 3, '#181425');
  } else if (opts.expr === 'rindo' || opts.expr === 'sorrindo' || opts.expr === 'emocionado') {
    c.line(29, 36, 35, 36, '#181425');
    c.px(28, 35, '#181425');
    c.px(36, 35, '#181425');
    if (opts.expr === 'rindo') c.rect(30, 37, 4, 2, '#ffffff');
  } else if (opts.expr === 'desconfiado') {
    c.line(29, 36, 35, 36, '#181425');
    c.line(24, 24, 29, 25, '#181425');
  } else {
    c.line(29, 36, 34, 36, '#733e39');
  }
  // Blush
  if (opts.expr === 'emocionado' || opts.expr === 'afetuosa' || opts.expr === 'sorrindo') {
    c.rect(23, 32, 3, 2, '#f6757a');
    c.rect(38, 32, 3, 2, '#f6757a');
  }
}

function drawOwlPortrait(c, expr = 'solene', hasHelmet = true) {
  drawPortraitBase(c, '#262b44', '#181425', '#fee761');
  // Body & wings
  c.ellipse(32, 48, 18, 16, '#b86f50');
  c.ellipse(32, 50, 13, 14, '#ead4aa');
  // Head
  c.ellipse(32, 27, 15, 14, '#e4a672');
  // Heart-shaped Barn Owl facial disc
  c.ellipse(27, 28, 7, 8, '#ffffff');
  c.ellipse(37, 28, 7, 8, '#ffffff');
  c.ellipse(32, 31, 6, 6, '#ead4aa');
  // Helmet (Ga'Hoole)
  if (hasHelmet) {
    c.ellipse(32, 18, 15, 8, '#8b9bb4');
    c.ellipse(32, 16, 13, 6, '#c0cbdc');
    c.rect(30, 10, 4, 14, '#feae34');
    c.rect(31, 10, 2, 14, '#fee761');
    c.line(18, 22, 46, 22, '#feae34');
  }
  // Eyes
  if (expr === 'feliz_penas' || expr === 'afetuoso') {
    c.line(24, 28, 28, 26, '#181425');
    c.line(36, 26, 40, 28, '#181425');
  } else {
    c.rect(25, 26, 4, 4, '#181425');
    c.rect(35, 26, 4, 4, '#181425');
    c.px(26, 27, '#fee761');
    c.px(36, 27, '#fee761');
  }
  // Beak
  c.px(31, 31, '#f77622'); c.px(32, 31, '#f77622');
  c.px(31, 32, '#feae34'); c.px(32, 32, '#feae34');
  c.px(32, 33, '#b86f50');
  if (expr === 'afetuoso') {
    c.px(48, 16, '#f6757a'); c.px(50, 16, '#f6757a');
    c.rect(48, 17, 3, 2, '#f6757a');
  }
}

function drawMollyPortrait(c, expr = 'curiosa') {
  drawPortraitBase(c, '#3a4466', '#181425', '#fee761');
  // Ears
  for (let i = 0; i < 8; i++) {
    c.line(18, 24 - i, 26 - i, 24, '#181425');
    c.line(46, 24 - i, 38 + i, 24, '#181425');
  }
  c.px(21, 21, '#b55088'); c.px(43, 21, '#b55088');
  // Head & body
  c.ellipse(32, 50, 14, 13, '#181425');
  c.ellipse(32, 31, 14, 12, '#181425');
  c.ellipse(32, 29, 12, 10, '#262b44');
  // Bright yellow eyes!
  if (expr === 'ronronando') {
    c.line(24, 29, 28, 29, '#fee761');
    c.line(36, 29, 40, 29, '#fee761');
  } else {
    c.ellipse(26, 29, 3, 3, '#fee761');
    c.ellipse(38, 29, 3, 3, '#fee761');
    c.rect(26, 27, 1, 4, '#181425');
    c.rect(38, 27, 1, 4, '#181425');
  }
  // Tiny pink nose + whiskers
  c.px(32, 33, '#f6757a');
  c.line(14, 32, 22, 33, '#8b9bb4');
  c.line(42, 33, 50, 32, '#8b9bb4');
  // Red gift ribbon bow on collar
  c.rect(28, 42, 8, 3, '#e43b44');
  c.px(32, 43, '#fee761');
}

function drawCutscene1() {
  const c = new PixelCanvas(240, 160);
  // Twilight La Push sky
  for (let y = 0; y < 95; y++) {
    const hex = y < 30 ? '#181425' : y < 60 ? '#262b44' : '#3a4466';
    c.rect(0, y, 240, 1, hex);
  }
  // Stars & moon glow
  for (const [sx, sy] of [[30, 18], [75, 12], [140, 22], [190, 15], [215, 28]]) {
    c.px(sx, sy, '#c0cbdc');
  }
  c.ellipse(185, 28, 12, 12, '#ead4aa');
  c.ellipse(183, 27, 10, 10, '#ffffff');
  // Sea stacks (La Push pillars)
  c.rect(20, 48, 26, 48, '#262b44');
  c.rect(24, 42, 16, 8, '#3a4466');
  c.rect(52, 58, 18, 38, '#193c3e');
  // Pine silhouettes on left
  for (let t = 0; t < 5; t++) {
    const tx = 10 + t * 18;
    for (let h = 0; h < 42; h++) {
      const w = Math.floor(h / 4) + 1;
      c.rect(tx - w, 54 + h, w * 2, 1, '#193c3e');
    }
  }
  // Bioluminescent cyan ocean (#0099db + #2ce8f5)
  c.rect(0, 94, 240, 28, '#124e89');
  for (let x = 0; x < 240; x += 6) {
    c.rect(x, 102 + (x % 3), 4, 2, '#0099db');
    c.rect(x + 2, 114 + ((x + 1) % 3), 5, 2, '#2ce8f5');
  }
  // Wet sand & glowing shoreline
  c.rect(0, 120, 240, 40, '#3a4466');
  c.rect(0, 120, 240, 3, '#2ce8f5');
  // Driftwood log & Treaty Line sign
  c.rect(145, 116, 52, 7, '#733e39');
  c.rect(147, 117, 48, 2, '#b86f50');
  c.rect(16, 104, 4, 22, '#733e39');
  c.rect(8, 96, 22, 10, '#ead4aa');
  // Nathália standing on beach
  c.rect(112, 106, 10, 18, '#ead4aa'); // linen top
  c.rect(113, 124, 3, 10, '#262b44');
  c.rect(118, 124, 3, 10, '#262b44');
  c.ellipse(117, 100, 6, 6, '#3e2731'); // hair
  c.rect(114, 98, 6, 5, '#e8b796'); // face
  // Soren on driftwood
  c.ellipse(166, 108, 6, 8, '#e4a672');
  c.ellipse(166, 110, 4, 6, '#ffffff');
  c.rect(162, 99, 8, 4, '#c0cbdc'); // helmet
  c.px(164, 104, '#181425'); c.px(168, 104, '#181425');
  return c;
}

function drawCutscene2() {
  const c = new PixelCanvas(240, 160);
  c.rect(0, 0, 240, 160, '#181425');
  c.rect(0, 80, 240, 40, '#124e89');
  c.rect(0, 120, 240, 40, '#262b44');
  // Stone Belle Époque balcony & wrought-iron arches
  c.rect(28, 34, 184, 88, '#262b44');
  c.rect(34, 40, 172, 76, '#181425');
  for (let x = 36; x <= 200; x += 28) {
    c.rect(x, 34, 6, 88, '#3a4466');
    c.ellipse(x + 3, 44, 5, 5, '#feae34');
    c.ellipse(x + 3, 44, 2, 2, '#fee761');
  }
  // Velvet crimson drapery
  c.rect(38, 40, 18, 34, '#68386c');
  c.rect(184, 40, 18, 34, '#68386c');
  // Balcony railing (Romeo & Juliet)
  c.rect(60, 74, 120, 4, '#5a6988');
  c.rect(86, 56, 8, 18, '#a22633'); // Romeo
  c.ellipse(90, 52, 4, 4, '#e8b796');
  c.rect(144, 56, 8, 18, '#f6757a'); // Juliet
  c.ellipse(148, 52, 4, 4, '#e8b796');
  // Stage below: Gramophone + Astra Centauri + Warpaint + Gecko with clapperboard
  c.rect(72, 114, 96, 10, '#733e39');
  c.rect(114, 104, 12, 10, '#feae34'); // gramophone horn
  c.rect(82, 98, 6, 16, '#0099db'); // guitarist 1
  c.rect(96, 98, 6, 16, '#b55088'); // guitarist 2
  c.rect(136, 98, 6, 16, '#e43b44'); // bassist
  // Tiny green gecko with clapperboard on stone wall
  c.rect(42, 112, 6, 4, '#63c74d');
  c.rect(48, 109, 5, 4, '#ffffff');
  c.rect(48, 109, 5, 1, '#181425');
  return c;
}

function drawCutscene3() {
  const c = new PixelCanvas(240, 160);
  // Starlit sky & cyan bioluminescent sea
  c.rect(0, 0, 240, 92, '#181425');
  for (let x = 10; x < 235; x += 19) {
    c.px(x, (x * 7) % 58 + 6, '#fee761');
    c.px(x + 7, (x * 11) % 62 + 4, '#ffffff');
  }
  c.rect(0, 92, 240, 32, '#124e89');
  for (let x = 0; x < 240; x += 5) {
    c.rect(x, 98 + (x % 4), 4, 2, '#2ce8f5');
  }
  // Wooden pier
  c.rect(20, 116, 200, 44, '#733e39');
  for (let x = 20; x < 220; x += 16) c.line(x, 116, x, 160, '#3e2731');
  // Fairy lantern string
  c.line(16, 28, 224, 28, '#5a6988');
  for (let x = 24; x <= 216; x += 24) {
    c.ellipse(x, 33, 3, 4, '#feae34');
    c.px(x, 33, '#fee761');
  }
  // Silhouettes of "Futuros Amigos" holding warm lanterns along the pier edges
  for (const fx of [28, 42, 56, 184, 198, 212]) {
    c.rect(fx, 100, 6, 16, '#262b44');
    c.ellipse(fx + 3, 96, 3, 3, '#3a4466');
    c.ellipse(fx + 7, 105, 2, 3, '#fee761');
  }
  // Wrapped birthday gift boxes!
  const gifts = [
    [68, 126, '#e43b44', '#fee761'],
    [82, 130, '#0099db', '#ffffff'],
    [152, 126, '#63c74d', '#fee761'],
    [168, 129, '#b55088', '#ead4aa'],
  ];
  for (const [gx, gy, boxCol, ribCol] of gifts) {
    c.rect(gx, gy, 11, 10, boxCol);
    c.rect(gx + 5, gy, 2, 10, ribCol);
    c.rect(gx, gy + 4, 11, 2, ribCol);
  }
  // Birthday cake table
  c.rect(112, 126, 16, 12, '#ead4aa');
  c.rect(115, 119, 10, 7, '#f6757a');
  c.px(117, 117, '#fee761'); c.px(120, 116, '#fee761'); c.px(123, 117, '#fee761');
  // Bruno (curly hair, beard, glasses, red cat hoodie, black pants, red All Stars)
  c.rect(96, 98, 10, 14, '#e43b44'); // red hoodie
  c.rect(99, 103, 4, 4, '#181425'); // cat emblem
  c.rect(97, 112, 3, 8, '#181425'); // black pants
  c.rect(102, 112, 3, 8, '#181425');
  c.rect(96, 120, 4, 2, '#e43b44'); c.px(99, 120, '#ffffff'); // red All Stars
  c.rect(102, 120, 4, 2, '#e43b44'); c.px(105, 120, '#ffffff');
  c.ellipse(101, 92, 5, 5, '#3e2731'); // curly hair + beard
  c.rect(98, 90, 6, 4, '#e8b796');
  c.px(99, 91, '#181425'); c.px(102, 91, '#181425'); // glasses
  // Molly (black cat with bright yellow eyes on gift box)
  c.rect(84, 123, 7, 6, '#181425');
  c.px(85, 121, '#181425'); c.px(89, 121, '#181425');
  c.px(86, 124, '#fee761'); c.px(89, 124, '#fee761');
  // Soren perched on railing
  c.ellipse(138, 108, 5, 7, '#e4a672');
  c.ellipse(138, 110, 3, 5, '#ffffff');
  return c;
}

async function generateAll() {
  // 1. Cutscenes (240x160)
  await drawCutscene1().saveWebp('public/assets/cutscenes/lapush_quorum.webp');
  await drawCutscene2().saveWebp('public/assets/cutscenes/belle_epoque.webp');
  await drawCutscene3().saveWebp('public/assets/cutscenes/pier_12jan.webp');

  // 2. Portraits (64x64)
  const portraits = [
    ['nathalia_calma', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#ead4aa', linenTop: true, expr: 'sorrindo' })],
    ['nathalia_curiosa', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#ead4aa', linenTop: true, expr: 'neutra' })],
    ['bruno_sorrindo', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, curly: true, beard: true, glasses: true, expr: 'sorrindo' })],
    ['bruno_emocionado', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, curly: true, beard: true, glasses: true, expr: 'emocionado' })],
    ['bruno_susto_pulo', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, curly: true, beard: true, glasses: true, expr: 'susto_pulo' })],
    ['bruno_rindo', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, curly: true, beard: true, glasses: true, expr: 'rindo' })],
    ['bruno_desconfiado', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#e43b44', catHoodie: true, curly: true, beard: true, glasses: true, expr: 'desconfiado' })],
    ['molly_curiosa', (c) => drawMollyPortrait(c, 'curiosa')],
    ['molly_ronronando', (c) => drawMollyPortrait(c, 'ronronando')],
    ['soren_solene', (c) => drawOwlPortrait(c, 'solene', true)],
    ['soren_feliz', (c) => drawOwlPortrait(c, 'feliz_penas', true)],
    ['soren_afetuoso', (c) => drawOwlPortrait(c, 'afetuoso', false)],
    ['soren_juiz', (c) => drawOwlPortrait(c, 'juiz', true)],
    ['ezylryb_sabio', (c) => drawOwlPortrait(c, 'solene', false)],
    ['romeu_dramatico', (c) => drawHumanPortrait(c, { hairMain: '#733e39', hairDark: '#3e2731', skin: '#e8b796', skinShadow: '#c28569', outfit: '#a22633', periodCollar: true, expr: 'emocionado' })],
    ['julieta_sonhadora', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#b55088', periodCollar: true, expr: 'sorrindo' })],
    ['astra_banda', (c) => drawHumanPortrait(c, { hairMain: '#181425', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#0099db', expr: 'sorrindo', accent: '#2ce8f5' })],
    ['warpaint_banda', (c) => drawHumanPortrait(c, { hairMain: '#b86f50', hairDark: '#733e39', skin: '#e8b796', skinShadow: '#c28569', outfit: '#68386c', expr: 'emocionado', accent: '#b55088' })],
    ['lapush_turma', (c) => drawHumanPortrait(c, { hairMain: '#3e2731', hairDark: '#181425', skin: '#e8b796', skinShadow: '#c28569', outfit: '#265c42', expr: 'sorrindo', bgTop: '#3a4466', accent: '#c0cbdc' })],
  ];

  for (const [name, fn] of portraits) {
    const pc = new PixelCanvas(64, 64);
    fn(pc);
    await pc.saveWebp(`public/assets/portraits/${name}.webp`);
  }

  // 3. Battle sprites (96x96)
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
  sorenBattle.rect(38, 80, 6, 6, '#8b9bb4');
  sorenBattle.rect(52, 80, 6, 6, '#8b9bb4');
  sorenBattle.outline('#181425');
  await sorenBattle.saveWebp('public/assets/sprites/battle_soren.webp');

  const balconyBattle = new PixelCanvas(96, 96);
  balconyBattle.rect(12, 66, 72, 6, '#5a6988');
  balconyBattle.rect(16, 72, 64, 16, '#3a4466');
  // Romeo
  balconyBattle.rect(26, 40, 14, 26, '#a22633');
  balconyBattle.rect(29, 40, 8, 5, '#ead4aa');
  balconyBattle.ellipse(33, 30, 8, 9, '#e8b796');
  balconyBattle.ellipse(33, 24, 9, 5, '#733e39');
  // Juliet
  balconyBattle.rect(56, 40, 14, 26, '#b55088');
  balconyBattle.rect(59, 40, 8, 5, '#ead4aa');
  balconyBattle.ellipse(63, 30, 8, 9, '#e8b796');
  balconyBattle.ellipse(63, 24, 9, 6, '#3e2731');
  balconyBattle.outline('#181425');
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
  // Cute Undertale boss eyes on cake
  cakeBattle.rect(38, 44, 4, 4, '#181425');
  cakeBattle.rect(54, 44, 4, 4, '#181425');
  cakeBattle.line(44, 50, 52, 50, '#181425');
  cakeBattle.outline('#181425');
  await cakeBattle.saveWebp('public/assets/sprites/battle_cake.webp');

  // 4. PWA Icons (192x192 & 512x512)
  const iconBase = new PixelCanvas(64, 64);
  iconBase.rect(0, 0, 64, 64, '#181425');
  iconBase.rect(4, 4, 56, 56, '#262b44');
  iconBase.rect(4, 40, 56, 20, '#124e89');
  iconBase.rect(4, 42, 56, 4, '#2ce8f5');
  iconBase.ellipse(32, 28, 14, 14, '#e43b44');
  iconBase.ellipse(32, 28, 10, 10, '#a22633');
  iconBase.rect(26, 22, 12, 12, '#fee761');
  iconBase.rect(28, 24, 8, 8, '#a22633');
  const iconBuf = Buffer.from(iconBase.buf);
  fs.mkdirSync('public/icons', { recursive: true });
  await sharp(iconBuf, { raw: { width: 64, height: 64, channels: 4 } })
    .resize(192, 192, { kernel: 'nearest' })
    .png()
    .toFile('public/icons/icon-192.png');
  await sharp(iconBuf, { raw: { width: 64, height: 64, channels: 4 } })
    .resize(512, 512, { kernel: 'nearest' })
    .png()
    .toFile('public/icons/icon-512.png');

  console.log('✓ Generated Endesga 32 cutscenes, portraits, battle sprites, and PWA icons');
}

generateAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
