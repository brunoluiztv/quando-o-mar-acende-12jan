import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { snapBufferToEndesga32 } from './pixellab-importer.mjs';

/**
 * Builds public/assets/sprites/ui_fx_sprites.webp (256x256, 2x HD, Endesga-32, binary alpha)
 * + src/generated/ui_fx_meta.json for battle projectiles, soul heart, minigame icons and badges.
 */

const W = 256;
const H = 256;
const OUT = [24, 20, 37];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

class Sprite {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.buf = new Uint8Array(w * h * 4);
  }
  px(x, y, hex) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const [r, g, b] = typeof hex === 'string' ? hexToRgb(hex) : hex;
    const i = (y * this.w + x) * 4;
    this.buf[i] = r;
    this.buf[i + 1] = g;
    this.buf[i + 2] = b;
    this.buf[i + 3] = 255;
  }
  alpha(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.buf[(y * this.w + x) * 4 + 3];
  }
  /** Paint a pattern of chars mapped to hex colours, scaled by `s`. */
  pattern(rows, map, s = 2, ox = 0, oy = 0) {
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const hex = map[ch];
        if (!hex) return;
        for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) this.px(ox + x * s + dx, oy + y * s + dy, hex);
      });
    });
    return this;
  }
  outline() {
    const snap = new Uint8Array(this.buf);
    const a = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : snap[(y * this.w + x) * 4 + 3]);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (a(x, y)) continue;
        if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) this.px(x, y, OUT);
      }
    }
    return this;
  }
}

function nearest(src, sw, sh, dw, dh) {
  const out = new Uint8Array(dw * dh * 4);
  for (let y = 0; y < dh; y++) {
    const sy = Math.min(sh - 1, Math.floor(((y + 0.5) * sh) / dh));
    for (let x = 0; x < dw; x++) {
      const sx = Math.min(sw - 1, Math.floor(((x + 0.5) * sw) / dw));
      const si = (sy * sw + sx) * 4;
      const di = (y * dw + x) * 4;
      out[di] = src[si];
      out[di + 1] = src[si + 1];
      out[di + 2] = src[si + 2];
      out[di + 3] = src[si + 3] >= 128 ? 255 : 0;
    }
  }
  return out;
}

async function loadPng(file, tw, th, resample) {
  if (!fs.existsSync(file)) return null;
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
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
  if (maxX < minX) return null;
  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const crop = new Uint8Array(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const si = ((minY + y) * info.width + minX + x) * 4;
      const di = (y * cw + x) * 4;
      crop[di] = data[si];
      crop[di + 1] = data[si + 1];
      crop[di + 2] = data[si + 2];
      crop[di + 3] = data[si + 3] >= 128 ? 255 : 0;
    }
  }
  // Fit inside (tw-2)x(th-2) preserving aspect, then centre with 1px margin for the outline.
  const iw = tw - 2;
  const ih = th - 2;
  const k = Math.min(iw / cw, ih / ch);
  const dw = Math.max(1, Math.round(cw * k));
  const dh = Math.max(1, Math.round(ch * k));
  const small =
    typeof resample === 'function'
      ? resample(crop, cw, ch, dw, dh, { fit: 'cover' })
      : nearest(crop, cw, ch, dw, dh);
  const s = new Sprite(tw, th);
  const ox = Math.floor((tw - dw) / 2);
  const oy = Math.floor((th - dh) / 2);
  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const i = (y * dw + x) * 4;
      if (small[i + 3] < 128) continue;
      s.px(ox + x, oy + y, [small[i], small[i + 1], small[i + 2]]);
    }
  }
  return s;
}

function recolorByLum(sprite, ramp) {
  // ramp: dark -> light hex list; outline pixels kept
  const rgb = ramp.map(hexToRgb);
  for (let i = 0; i < sprite.buf.length; i += 4) {
    if (!sprite.buf[i + 3]) continue;
    const r = sprite.buf[i], g = sprite.buf[i + 1], b = sprite.buf[i + 2];
    if (r === 24 && g === 20 && b === 37) continue;
    const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    const c = rgb[Math.min(rgb.length - 1, Math.floor(lum * rgb.length))];
    sprite.buf[i] = c[0];
    sprite.buf[i + 1] = c[1];
    sprite.buf[i + 2] = c[2];
  }
  return sprite;
}

// ---------------------------------------------------------------------------
// Hand-crafted pixel patterns (1 char = 2x2 HD pixels)
// ---------------------------------------------------------------------------

const P = {
  soul_shield_ring: {
    w: 36, h: 36,
    rows: [
      '.....cccccccc.....',
      '...ccwwwwwwwwcc...',
      '..cwwc......cwwc..',
      '.cwc..........cwc.',
      '.cw............wc.',
      'cwc............cwc',
      'cw..............wc',
      'cw..............wc',
      'cw..............wc',
      'cw..............wc',
      'cw..............wc',
      'cw..............wc',
      'cwc............cwc',
      '.cw............wc.',
      '.cwc..........cwc.',
      '..cwwc......cwwc..',
      '...ccwwwwwwwwcc...',
      '.....cccccccc.....',
    ],
    map: { c: '#2ce8f5', w: '#ffffff' },
    outline: false,
  },
  soul_regen_spark: {
    w: 16, h: 16,
    rows: ['...g....', '...y....', '.gyWyg..', '...y....', '...g....', '........', '........', '........'],
    map: { g: '#63c74d', y: '#fee761', W: '#ffffff' },
  },
  proj_heal: {
    w: 20, h: 20,
    rows: ['....gg....', '...gGg....', '..gGl.rr..', '.gGl.rRRr.', '.gl..rRWr.', '..rr.rRRr.', '.rRRr.rr..', '.rRWr.....', '.rRRr.....', '..rr......'],
    map: { g: '#3e8948', G: '#63c74d', l: '#265c42', r: '#a22633', R: '#e43b44', W: '#ffffff' },
  },
  proj_wave: {
    w: 24, h: 20,
    rows: [
      '......wwcc..',
      '....wwccbbc.',
      '...wcbbbb.cc',
      '..wcbbddb...',
      '.wcbbdddb...',
      'wcbbddddbb..',
      'cbbdddddddbb',
      'bbddddddddbb',
      'ddddddddddbd',
      '.dddddddddd.',
    ],
    map: { w: '#ffffff', c: '#2ce8f5', b: '#0099db', d: '#124e89' },
  },
  proj_ring: {
    w: 24, h: 24,
    rows: [
      '....yyyy....',
      '..yyWaaayy..',
      '.yWa....aay.',
      '.ya......ab.',
      'yWa......aab',
      'ya........ab',
      'ya........ab',
      'yaa......abb',
      '.ya......ab.',
      '.yaa....abb.',
      '..bbaaaabb..',
      '....bbbb....',
    ],
    map: { y: '#fee761', W: '#ffffff', a: '#feae34', b: '#b86f50' },
  },
  proj_star: {
    w: 24, h: 24,
    rows: [
      '.....ww.....',
      '.....cw.....',
      '.s...cw...s.',
      '..s..cw..s..',
      '...sccwws...',
      'wcccccWwwwww',
      'wwwwwwWccccc',
      '...swwccs...',
      '..s..wc..s..',
      '.s...wc...s.',
      '.....wc.....',
      '.....ww.....',
    ],
    map: { w: '#ffffff', c: '#2ce8f5', W: '#ffffff', s: '#c0cbdc' },
  },
  proj_gift_paw: {
    w: 24, h: 24,
    rows: [
      '...pp..pp...',
      '..pPPppPPp..',
      '...ppPPpp...',
      '.aaaaPPaaaa.',
      '.ayyyPPyyya.',
      '.aaaaPPaaaa.',
      '.oyyyPPyyyo.',
      '.oyyyPPyyyo.',
      '.oyWyPPyyyo.',
      '.oyyyPPyyyo.',
      '.oooopPoooo.',
      '............',
    ],
    map: { p: '#f6757a', P: '#ffffff', a: '#feae34', y: '#fee761', o: '#f77622', W: '#ffffff' },
  },
  wind_ring: {
    w: 32, h: 56,
    rows: [
      '...yyyyyy.......',
      '..yaccccay......',
      '.ya......ay.....',
      '.yc......cy.....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      'yc........cy....',
      'ya........ay....',
      '.yc......cy.....',
      '.ya......ay.....',
      '..yaccccay......',
      '...yyyyyy.......',
      '................',
      '................',
    ].map((r) => r.slice(0, 11).padStart(13, '.').padEnd(16, '.')),
    map: { y: '#fee761', a: '#feae34', c: '#2ce8f5' },
  },
  wind_gust: {
    w: 36, h: 16,
    rows: ['....sssss.........', '..ss.....ww.......', '.s..wwww...s......', 's..w....w..ssssss.', 's...ww..w.........', '.s.....w...ssss...', '..sssss...........', '..................'],
    map: { s: '#c0cbdc', w: '#ffffff' },
  },
  badge_talk: {
    w: 24, h: 24,
    rows: ['............', '.wwwwwwwwww.', 'wwwwwwwwwwww', 'wwwwwwwwwwww', 'ww.ww.ww.www', 'ww.ww.ww.www', 'wwwwwwwwwwww', 'wwwwwwwwwwww', '.wwwwwwwwww.', '...www......', '...ww.......', '...w........'],
    map: { w: '#ffffff', '.': null },
    fillDots: '#181425',
  },
  badge_inspect: {
    w: 24, h: 24,
    rows: ['............', '.yyyyyyyyyy.', 'yyyyssssyyyy', 'yyysWccsyyyy', 'yyscccccsyyy', 'yyscccccsyyy', 'yyyscccsyyyy', 'yyyysssbyyyy', '.yyyyyyybby.', '...yyy....b.', '...yy.......', '...y........'],
    map: { y: '#fee761', s: '#5a6988', W: '#ffffff', c: '#2ce8f5', b: '#733e39' },
  },
  badge_music: {
    w: 24, h: 24,
    rows: ['............', '.cccccccccc.', 'ccccccddcccc', 'ccccccdddccc', 'ccccccdccdcc', 'ccccccdccccc', 'ccccddddcccc', 'cccdddddcccc', '.ccdddddccc.', '...ccc......', '...cc.......', '...c........'],
    map: { c: '#2ce8f5', d: '#181425' },
  },
  badge_gift: {
    w: 24, h: 24,
    rows: ['............', '.pppppppppp.', 'ppppwppwpppp', 'pppppwwppppp', 'ppaaaayaaaap', 'ppaaaayaaaap', 'ppooooyoooop', 'ppooooyoooop', '.pooooyoooo.', '...ppp......', '...pp.......', '...p........'],
    map: { p: '#f6757a', w: '#ffffff', a: '#feae34', y: '#fee761', o: '#f77622' },
  },
  badge_camera: {
    w: 24, h: 24,
    rows: ['............', '.gggggggggg.', 'gggssggggggg', 'gsssssssssgg', 'gsssbbbssssg', 'gssbcWbsssyg', 'gssbccbssssg', 'gsssbbbssssg', '.gssssssssg.', '...ggg......', '...gg.......', '...g........'],
    map: { g: '#63c74d', s: '#3a4466', b: '#181425', c: '#2ce8f5', W: '#ffffff', y: '#fee761' },
  },
};

function gem(base, hi, dark) {
  return {
    w: 32, h: 16,
    rows: [
      '...hhhhhhhhhh...',
      '..hWWhhhhhhhbb..',
      '.hWhbbbbbbbbbdd.',
      'hhbbbbbbbbbbbbdd',
      'dbbbbbbbbbbbbbdd',
      '.ddbbbbbbbbbbdd.',
      '..dddddddddddd..',
      '...dddddddddd...',
    ],
    map: { h: hi, W: '#ffffff', b: base, d: dark },
  };
}
P.rhythm_gem_cyan = gem('#0099db', '#2ce8f5', '#124e89');
P.rhythm_gem_gold = gem('#feae34', '#fee761', '#b86f50');
P.rhythm_gem_plum = gem('#b55088', '#f6757a', '#68386c');
P.rhythm_gem_green = gem('#3e8948', '#63c74d', '#265c42');

export async function buildUiFxSprites(context = {}) {
  const { toIndexedWebp, resampleNearestCenter } = context;
  const raw = 'assets-raw/pixellab';
  const sprites = {};

  // 1. PixelLab-sourced sprites
  const sourced = [
    ['erlenmeyer_flask', path.join(raw, 'test_erlenmeyer_64x64.png'), 64, 64],
    ['ing_shell', path.join(raw, 'props/shell_a.png'), 32, 32],
    ['ing_ipomoea', path.join(raw, 'props/ipomoea_a.png'), 32, 32],
    ['ing_seawater', path.join(raw, 'test_erlenmeyer_64x64.png'), 32, 32, ['#124e89', '#0099db', '#2ce8f5', '#ffffff']],
    ['moon_crescent', path.join(raw, 'ui-fx/moon_crescent.png'), 32, 32],
    ['proj_feather', path.join(raw, 'ui-fx/owl_feather_blade.png'), 24, 24],
    ['proj_note', path.join(raw, 'ui-fx/sonic_note.png'), 24, 24],
    ['proj_rose', path.join(raw, 'ui-fx/verona_rose_crest.png'), 24, 24],
    ['soul_heart_red', path.join(raw, 'ui-fx/soul_heart_hd.png'), 28, 28, ['#a22633', '#e43b44', '#e43b44', '#f6757a', '#ffffff']],
    ['soul_heart_cyan', path.join(raw, 'ui-fx/soul_heart_hd.png'), 28, 28, ['#124e89', '#0099db', '#2ce8f5', '#2ce8f5', '#ffffff']],
  ];
  const built = [];
  for (const [name, file, w, h, ramp] of sourced) {
    let s = await loadPng(file, w, h, resampleNearestCenter);
    if (!s) continue;
    if (ramp) recolorByLum(s, ramp);
    s.outline();
    built.push([name, s]);
  }

  // 2. Hand-crafted sprites
  for (const [name, def] of Object.entries(P)) {
    const s = new Sprite(def.w, def.h);
    if (def.fillDots) {
      // speech bubble: dots are ink inside the bubble body
      def.rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          const inside = ch === '.' && row.slice(0, x).includes('w') && row.slice(x).includes('w');
          const hex = ch === 'w' ? def.map.w : inside ? def.fillDots : null;
          if (!hex) return;
          for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) s.px(x * 2 + dx, y * 2 + dy, hex);
        });
      });
    } else {
      s.pattern(def.rows, def.map, 2);
    }
    if (def.outline !== false) s.outline();
    built.push([name, s]);
  }

  // 3. Shelf-pack into 256x256
  built.sort((a, b) => b[1].h - a[1].h);
  const atlas = new Uint8Array(W * H * 4);
  let cx = 0, cy = 0, shelfH = 0;
  for (const [name, s] of built) {
    if (cx + s.w > W) {
      cx = 0;
      cy += shelfH;
      shelfH = 0;
    }
    if (cy + s.h > H) throw new Error(`ui_fx_sprites atlas overflow at ${name}`);
    for (let y = 0; y < s.h; y++) {
      for (let x = 0; x < s.w; x++) {
        const si = (y * s.w + x) * 4;
        if (!s.buf[si + 3]) continue;
        const di = ((cy + y) * W + cx + x) * 4;
        atlas[di] = s.buf[si];
        atlas[di + 1] = s.buf[si + 1];
        atlas[di + 2] = s.buf[si + 2];
        atlas[di + 3] = 255;
      }
    }
    sprites[name] = { x: cx, y: cy, w: s.w, h: s.h };
    cx += s.w;
    shelfH = Math.max(shelfH, s.h);
  }

  snapBufferToEndesga32(atlas);
  const outPath = 'public/assets/sprites/ui_fx_sprites.webp';
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  if (typeof toIndexedWebp === 'function') {
    await toIndexedWebp(atlas, W, H, outPath, { binaryAlpha: true, anchorStrength: 0.4 });
  } else {
    await sharp(Buffer.from(atlas), { raw: { width: W, height: H, channels: 4 } })
      .webp({ lossless: true, effort: 6 })
      .toFile(outPath);
  }
  fs.mkdirSync('src/generated', { recursive: true });
  fs.writeFileSync('src/generated/ui_fx_meta.json', JSON.stringify({ width: W, height: H, scale: 2, sprites }, null, 2));
  console.log(`✓ Built ui_fx_sprites.webp (${W}x${H}) with ${Object.keys(sprites).length} sprites`);
}

export default buildUiFxSprites;
