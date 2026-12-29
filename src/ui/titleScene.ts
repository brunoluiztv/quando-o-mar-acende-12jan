import atlasMeta from '../generated/characters_atlas.json';
import { ENDESGA32 } from '../engine/palette';

interface AtlasFrame {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ATLAS_FRAMES = atlasMeta.frames as Record<string, AtlasFrame[]>;
const ATLAS_SCALE = (atlasMeta as { scale?: number }).scale || 1;

const VIEW_W = 270;
const VIEW_H = 480;
const RENDER_SCALE = 3;
const SAFE_LEFT = 28;
const SAFE_RIGHT = 242;

const VIGNETTE_DURATION_MS = 2800;

// 4x6 crisp pixel bitmap font (uppercase, lowercase, digits, Portuguese accents)
const PIX_GLYPHS: Record<string, readonly string[]> = {
  A: ['.11.', '1..1', '1111', '1..1', '1..1', '....'],
  B: ['111.', '1..1', '111.', '1..1', '111.', '....'],
  C: ['.111', '1...', '1...', '1...', '.111', '....'],
  D: ['111.', '1..1', '1..1', '1..1', '111.', '....'],
  E: ['1111', '1...', '111.', '1...', '1111', '....'],
  F: ['1111', '1...', '111.', '1...', '1...', '....'],
  G: ['.111', '1...', '1.11', '1..1', '.111', '....'],
  H: ['1..1', '1..1', '1111', '1..1', '1..1', '....'],
  I: ['111.', '.1..', '.1..', '.1..', '111.', '....'],
  J: ['..11', '...1', '...1', '1..1', '.11.', '....'],
  K: ['1..1', '1.1.', '11..', '1.1.', '1..1', '....'],
  L: ['1...', '1...', '1...', '1...', '1111', '....'],
  M: ['1..1', '1111', '1111', '1..1', '1..1', '....'],
  N: ['1..1', '11.1', '1.11', '1..1', '1..1', '....'],
  O: ['.11.', '1..1', '1..1', '1..1', '.11.', '....'],
  P: ['111.', '1..1', '111.', '1...', '1...', '....'],
  Q: ['.11.', '1..1', '1..1', '1.11', '.111', '....'],
  R: ['111.', '1..1', '111.', '1.1.', '1..1', '....'],
  S: ['.111', '1...', '.11.', '...1', '111.', '....'],
  T: ['1111', '.1..', '.1..', '.1..', '.1..', '....'],
  U: ['1..1', '1..1', '1..1', '1..1', '.11.', '....'],
  V: ['1..1', '1..1', '1..1', '.11.', '.11.', '....'],
  W: ['1..1', '1..1', '1111', '1111', '1..1', '....'],
  X: ['1..1', '.11.', '.11.', '.11.', '1..1', '....'],
  Y: ['1..1', '1..1', '.11.', '..1.', '..1.', '....'],
  Z: ['1111', '..1.', '.1..', '1...', '1111', '....'],
  a: ['....', '.11.', '...1', '.111', '1..1', '.111'],
  b: ['1...', '111.', '1..1', '1..1', '111.', '....'],
  c: ['....', '.111', '1...', '1...', '.111', '....'],
  d: ['...1', '.111', '1..1', '1..1', '.111', '....'],
  e: ['....', '.11.', '1111', '1...', '.111', '....'],
  f: ['..11', '.1..', '111.', '.1..', '.1..', '....'],
  g: ['....', '.111', '1..1', '.111', '...1', '.11.'],
  h: ['1...', '111.', '1..1', '1..1', '1..1', '....'],
  i: ['.1..', '....', '.1..', '.1..', '.1..', '....'],
  j: ['..1.', '....', '..1.', '..1.', '1.1.', '.1..'],
  k: ['1...', '1.1.', '11..', '1.1.', '1..1', '....'],
  l: ['.1..', '.1..', '.1..', '.1..', '..1.', '....'],
  m: ['....', '11.1', '1111', '1..1', '1..1', '....'],
  n: ['....', '111.', '1..1', '1..1', '1..1', '....'],
  o: ['....', '.11.', '1..1', '1..1', '.11.', '....'],
  p: ['....', '111.', '1..1', '111.', '1...', '1...'],
  q: ['....', '.111', '1..1', '.111', '...1', '...1'],
  r: ['....', '1.11', '11..', '1...', '1...', '....'],
  s: ['....', '.111', '11..', '..11', '111.', '....'],
  t: ['.1..', '111.', '.1..', '.1..', '..11', '....'],
  u: ['....', '1..1', '1..1', '1..1', '.111', '....'],
  v: ['....', '1..1', '1..1', '.11.', '.11.', '....'],
  w: ['....', '1..1', '1111', '1111', '1..1', '....'],
  x: ['....', '1..1', '.11.', '.11.', '1..1', '....'],
  y: ['....', '1..1', '1..1', '.111', '...1', '.11.'],
  z: ['....', '1111', '..1.', '.1..', '1111', '....'],
  é: ['..1.', '.1..', '.11.', '1111', '1...', '.111'],
  í: ['..1.', '.1..', '....', '.1..', '.1..', '.1..'],
  á: ['..1.', '.11.', '...1', '.111', '1..1', '.111'],
  ã: ['.1.1', '1.1.', '.11.', '1..1', '.111', '....'],
  ó: ['..1.', '.11.', '1..1', '1..1', '.11.', '....'],
  ç: ['....', '.111', '1...', '.111', '..1.', '.1..'],
  '0': ['.11.', '1.11', '11.1', '1..1', '.11.', '....'],
  '1': ['.1..', '11..', '.1..', '.1..', '111.', '....'],
  '2': ['111.', '...1', '.11.', '1...', '1111', '....'],
  '3': ['111.', '...1', '.11.', '...1', '111.', '....'],
  '4': ['1..1', '1..1', '1111', '...1', '...1', '....'],
  '5': ['1111', '1...', '111.', '...1', '111.', '....'],
  '6': ['.111', '1...', '111.', '1..1', '.11.', '....'],
  '7': ['1111', '...1', '..1.', '.1..', '.1..', '....'],
  '8': ['.11.', '1..1', '.11.', '1..1', '.11.', '....'],
  '9': ['.11.', '1..1', '.111', '...1', '.11.', '....'],
  '&': ['.11.', '1.1.', '.1..', '1.11', '.1.1', '....'],
  "'": ['.1..', '.1..', '....', '....', '....', '....'],
  '/': ['...1', '..1.', '.1..', '.1..', '1...', '....'],
  '-': ['....', '....', '1111', '....', '....', '....'],
  '.': ['....', '....', '....', '....', '.1..', '....'],
  ' ': ['....', '....', '....', '....', '....', '....'],
};

interface Star {
  x: number;
  y: number;
  phase: number;
  speed: number;
  color: string;
}

interface Vignette {
  label: string;
  drawIcon: (ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) => void;
}

export class TitleScene {
  private canvas: HTMLCanvasElement | null;
  private ctx: CanvasRenderingContext2D | null;
  private rafId: number | null = null;
  private startTime = 0;

  private deskImg = new Image();
  private deskReady = false;
  private atlasImg = new Image();
  private atlasReady = false;

  private stars: Star[] = [];
  private vignettes: Vignette[];

  constructor(canvasId = 'title-canvas') {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
    if (this.canvas) {
      this.canvas.width = VIEW_W * RENDER_SCALE;
      this.canvas.height = VIEW_H * RENDER_SCALE;
    }
    this.ctx = this.canvas?.getContext('2d') ?? null;

    this.deskImg.onload = () => {
      this.deskReady = this.deskImg.naturalWidth >= 256 && this.deskImg.naturalHeight >= 256;
    };
    this.deskImg.onerror = () => {
      this.deskReady = false;
    };
    this.deskImg.src = 'assets/sprites/title_desk_sheet.webp';

    this.atlasImg.onload = () => {
      this.atlasReady = this.atlasImg.naturalWidth > 0;
    };
    this.atlasImg.onerror = () => {
      this.atlasReady = false;
    };
    this.atlasImg.src = 'assets/sprites/characters_atlas.webp';

    this.initStars();
    this.vignettes = this.buildVignettes();
  }

  private initStars(): void {
    const colors = [ENDESGA32.white, ENDESGA32.gold, ENDESGA32.cyanGlow, ENDESGA32.mistMid];
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 73 + 19) % (VIEW_W - 12)) + 6;
      const ry = ((i * 47 + 11) % (VIEW_H - 18)) + 6;
      this.stars.push({
        x: rx,
        y: ry,
        phase: (i * 0.67) % (Math.PI * 2),
        speed: 0.002 + (i % 5) * 0.0007,
        color: colors[i % colors.length],
      });
    }
  }

  public start(): void {
    if (this.rafId !== null || !this.ctx || !this.canvas) return;
    this.startTime = performance.now();
    const tick = (now: number) => {
      const screen = document.getElementById('title-screen');
      if (!screen || !screen.classList.contains('active')) {
        this.rafId = null;
        return;
      }
      this.render(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private drawPixelText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    color: string,
    scale = 1,
    shadowColor?: string,
  ): void {
    const drawPass = (ox: number, oy: number, fill: string) => {
      ctx.fillStyle = fill;
      let cursorX = Math.round(x + ox);
      const baseY = Math.round(y + oy);
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const glyph = PIX_GLYPHS[ch] ?? PIX_GLYPHS[ch.toLowerCase()] ?? PIX_GLYPHS[' '];
        for (let row = 0; row < glyph.length; row++) {
          const line = glyph[row];
          for (let col = 0; col < line.length; col++) {
            if (line[col] === '1') {
              ctx.fillRect(cursorX + col * scale, baseY + row * scale, scale, scale);
            }
          }
        }
        cursorX += 5 * scale;
      }
    };

    if (shadowColor) {
      drawPass(scale, scale, shadowColor);
    }
    drawPass(0, 0, color);
  }

  private measurePixelText(text: string, scale = 1): number {
    if (!text.length) return 0;
    return text.length * 5 * scale - scale;
  }

  private drawAtlasSprite(
    ctx: CanvasRenderingContext2D,
    key: string,
    dx: number,
    dy: number,
    timeMs: number,
    scale = 1,
  ): boolean {
    if (!this.atlasReady || !this.atlasImg.complete || this.atlasImg.naturalWidth <= 0) return false;
    const frames = ATLAS_FRAMES[key];
    if (!frames || frames.length === 0) return false;
    const safeTime = Math.max(0, timeMs);
    const idx = Math.floor(safeTime / 280) % frames.length;
    const f = frames[idx];
    if (!f || f.w <= 0 || f.h <= 0) return false;
    ctx.drawImage(
      this.atlasImg,
      f.x,
      f.y,
      f.w,
      f.h,
      Math.round(dx),
      Math.round(dy),
      Math.round((f.w / ATLAS_SCALE) * scale),
      Math.round((f.h / ATLAS_SCALE) * scale),
    );
    return true;
  }

  private buildVignettes(): Vignette[] {
    return [
      {
        label: 'Biotech & Mar',
        drawIcon: (ctx, cx, cy, t) => {
          // Glowing cyan Aliivibrio fischeri Erlenmeyer flask + ocean wave
          const pulse = Math.sin(t / 240) > 0;
          const ox = cx - 22;
          const oy = cy - 12;
          // Flask outline & glass
          ctx.fillStyle = ENDESGA32.bg;
          ctx.fillRect(ox + 6, oy + 1, 6, 8);
          ctx.fillRect(ox + 4, oy + 8, 10, 4);
          ctx.fillRect(ox + 2, oy + 12, 14, 9);
          ctx.fillStyle = ENDESGA32.mistLight;
          ctx.fillRect(ox + 7, oy + 2, 4, 7);
          ctx.fillRect(ox + 5, oy + 9, 8, 3);
          ctx.fillRect(ox + 3, oy + 13, 12, 7);
          // Bioluminescent culture inside
          ctx.fillStyle = ENDESGA32.seaDeep;
          ctx.fillRect(ox + 3, oy + 16, 12, 4);
          ctx.fillStyle = pulse ? ENDESGA32.cyanGlow : ENDESGA32.seaBright;
          ctx.fillRect(ox + 4, oy + 14, 10, 4);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(ox + 6, oy + 15, 2, 2);
          ctx.fillRect(ox + 10, oy + 14, 1, 1);
          // Rising glow motes
          const moteY = oy + 6 - (Math.floor(t / 220) % 4);
          ctx.fillStyle = ENDESGA32.cyanGlow;
          ctx.fillRect(ox + 8, moteY, 1, 1);
          ctx.fillRect(ox + 15, oy + 10, 1, 1);

          // Bioluminescent wave beside flask
          const wx = cx + 2;
          const wy = cy - 2;
          ctx.fillStyle = ENDESGA32.seaDeep;
          ctx.fillRect(wx, wy + 5, 22, 6);
          ctx.fillStyle = ENDESGA32.seaBright;
          ctx.fillRect(wx + 1, wy + 3, 20, 4);
          ctx.fillStyle = ENDESGA32.cyanGlow;
          const shift = Math.floor(t / 260) % 3;
          ctx.fillRect(wx + 2 + shift, wy + 2, 7, 2);
          ctx.fillRect(wx + 11, wy + 3, 6, 2);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(wx + 4 + shift, wy + 2, 2, 1);
        },
      },
      {
        label: "Ga'Hoole",
        drawIcon: (ctx, cx, cy, t) => {
          // Soren owl from title_desk_sheet (128,128) or characters_atlas soren_idle + silver helmet glint
          let drew = false;
          if (this.deskReady && this.deskImg.complete && this.deskImg.naturalWidth >= 256) {
            const deskScale = this.deskImg.naturalWidth / 256;
            ctx.drawImage(
              this.deskImg,
              128 * deskScale,
              128 * deskScale,
              128 * deskScale,
              128 * deskScale,
              cx - 18,
              cy - 17,
              36,
              36,
            );
            drew = true;
          } else {
            drew = this.drawAtlasSprite(ctx, 'soren_idle', cx - 18, cy - 17, t, 1);
          }
          if (!drew) {
            // Multi-tone barn owl + Ga'Hoole silver battle helmet pixel cluster
            ctx.fillStyle = ENDESGA32.bg;
            ctx.fillRect(cx - 9, cy - 12, 18, 22);
            ctx.fillStyle = ENDESGA32.sandWarm;
            ctx.fillRect(cx - 7, cy - 4, 14, 12);
            ctx.fillStyle = ENDESGA32.white;
            ctx.fillRect(cx - 5, cy - 2, 10, 8);
            ctx.fillStyle = ENDESGA32.mistMid;
            ctx.fillRect(cx - 8, cy - 11, 16, 7);
            ctx.fillStyle = ENDESGA32.mistLight;
            ctx.fillRect(cx - 7, cy - 10, 14, 3);
            ctx.fillStyle = ENDESGA32.bg;
            ctx.fillRect(cx - 4, cy - 6, 2, 2);
            ctx.fillRect(cx + 2, cy - 6, 2, 2);
            ctx.fillStyle = ENDESGA32.amber;
            ctx.fillRect(cx - 1, cy - 4, 2, 2);
          }
          // Twinkling silver battle helm star
          if (Math.floor(t / 350) % 2 === 0) {
            ctx.fillStyle = ENDESGA32.gold;
            ctx.fillRect(cx + 12, cy - 12, 3, 1);
            ctx.fillRect(cx + 13, cy - 13, 1, 3);
          }
        },
      },
      {
        label: 'La Push 2008',
        drawIcon: (ctx, cx, cy, t) => {
          // Misty Pacific Northwest pines + glowing bonfire
          for (const px of [cx - 22, cx - 10, cx + 10]) {
            ctx.fillStyle = ENDESGA32.pineDark;
            ctx.fillRect(px + 2, cy - 12, 6, 4);
            ctx.fillRect(px, cy - 8, 10, 5);
            ctx.fillStyle = ENDESGA32.pineMid;
            ctx.fillRect(px + 1, cy - 7, 8, 3);
            ctx.fillRect(px - 1, cy - 3, 12, 6);
            ctx.fillStyle = ENDESGA32.woodDark;
            ctx.fillRect(px + 4, cy + 3, 2, 5);
          }
          // Mist streaks
          ctx.fillStyle = ENDESGA32.mistMid;
          ctx.fillRect(cx - 24, cy + 5, 16, 1);
          ctx.fillRect(cx + 6, cy - 6, 14, 1);

          // Bonfire in center-right
          const fx = cx - 4;
          const fy = cy - 4;
          if (!this.drawAtlasSprite(ctx, 'fogueira_idle', fx - 6, fy - 4, t, 0.75)) {
            const flicker = Math.floor(t / 140) % 2;
            ctx.fillStyle = ENDESGA32.woodDark;
            ctx.fillRect(fx, fy + 10, 10, 3);
            ctx.fillStyle = ENDESGA32.alertOrange;
            ctx.fillRect(fx + 1, fy + 4 + flicker, 8, 6);
            ctx.fillStyle = ENDESGA32.gold;
            ctx.fillRect(fx + 3, fy + 2 - flicker, 4, 6);
          }
        },
      },
      {
        label: 'Terra-média',
        drawIcon: (ctx, cx, cy, t) => {
          // Gandalf pointed grey hat, glowing staff & emerald-gold dragon firework
          const hx = cx - 18;
          const hy = cy - 11;
          ctx.fillStyle = ENDESGA32.bg;
          ctx.fillRect(hx + 5, hy, 4, 5);
          ctx.fillRect(hx + 3, hy + 5, 8, 5);
          ctx.fillRect(hx, hy + 10, 15, 3);
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(hx + 6, hy + 1, 2, 4);
          ctx.fillRect(hx + 4, hy + 5, 6, 5);
          ctx.fillStyle = ENDESGA32.mistMid;
          ctx.fillRect(hx + 5, hy + 2, 2, 6);
          ctx.fillRect(hx + 1, hy + 10, 13, 2);

          // Wooden staff with crystal glow
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(cx + 1, cy - 8, 2, 20);
          ctx.fillStyle = ENDESGA32.sandShadow;
          ctx.fillRect(cx + 1, cy - 8, 1, 18);
          ctx.fillStyle = ENDESGA32.amber;
          ctx.fillRect(cx, cy - 12, 4, 4);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(cx + 1, cy - 11, 2, 2);

          // Emerald & gold firework burst
          const step = Math.floor(t / 220) % 3;
          const r = 4 + step * 2;
          const fx = cx + 15;
          const fy = cy - 5;
          ctx.fillStyle = ENDESGA32.healGreen;
          ctx.fillRect(fx - r, fy, 2, 2);
          ctx.fillRect(fx + r - 1, fy, 2, 2);
          ctx.fillStyle = ENDESGA32.gold;
          ctx.fillRect(fx, fy - r, 2, 2);
          ctx.fillRect(fx, fy + r - 1, 2, 2);
          ctx.fillStyle = ENDESGA32.amber;
          ctx.fillRect(fx - 2, fy - 2, 4, 4);
        },
      },
      {
        label: 'Astra & Warpaint',
        drawIcon: (ctx, cx, cy, t) => {
          // Pink/cyan Klein bottle + Olympic White 1966 Fender Jaguar
          const kx = cx - 20;
          const ky = cy - 11;
          ctx.fillStyle = ENDESGA32.bg;
          ctx.fillRect(kx + 2, ky, 10, 21);
          ctx.fillStyle = ENDESGA32.plum;
          ctx.fillRect(kx + 3, ky + 6, 8, 13);
          ctx.fillStyle = ENDESGA32.blossom;
          ctx.fillRect(kx + 4, ky + 2, 5, 10);
          ctx.fillStyle = Math.floor(t / 300) % 2 === 0 ? ENDESGA32.cyanGlow : ENDESGA32.white;
          ctx.fillRect(kx + 5, ky + 8, 4, 7);

          // Olympic White Fender Jaguar
          const gx = cx - 2;
          const gy = cy - 10;
          ctx.fillStyle = ENDESGA32.bg;
          ctx.fillRect(gx + 10, gy, 4, 10);
          ctx.fillRect(gx + 2, gy + 8, 16, 13);
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(gx + 11, gy + 1, 2, 9);
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(gx + 3, gy + 9, 14, 11);
          ctx.fillStyle = ENDESGA32.sandLight;
          ctx.fillRect(gx + 4, gy + 17, 12, 3);
          ctx.fillStyle = ENDESGA32.crimsonDark;
          ctx.fillRect(gx + 7, gy + 11, 7, 5);
          ctx.fillStyle = ENDESGA32.mistLight;
          ctx.fillRect(gx + 8, gy + 13, 5, 1);
        },
      },
      {
        label: 'Sacada de Verona',
        drawIcon: (ctx, cx, cy, t) => {
          // Belle Époque hanging lanterns + 3-step ladder
          const glow = Math.floor(t / 280) % 2 === 0;
          for (const lx of [cx - 16, cx + 12]) {
            ctx.fillStyle = ENDESGA32.bg;
            ctx.fillRect(lx, cy - 13, 1, 4);
            ctx.fillRect(lx - 3, cy - 9, 7, 9);
            ctx.fillStyle = ENDESGA32.amber;
            ctx.fillRect(lx - 2, cy - 8, 5, 7);
            ctx.fillStyle = glow ? ENDESGA32.gold : ENDESGA32.white;
            ctx.fillRect(lx - 1, cy - 6, 3, 4);
          }

          // 3-step ladder in center
          const sx = cx - 5;
          const sy = cy - 9;
          ctx.fillStyle = ENDESGA32.bark;
          ctx.fillRect(sx - 1, sy - 1, 12, 21);
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(sx, sy, 2, 19);
          ctx.fillRect(sx + 8, sy, 2, 19);
          ctx.fillStyle = ENDESGA32.sandShadow;
          ctx.fillRect(sx + 2, sy + 3, 6, 2);
          ctx.fillRect(sx + 2, sy + 9, 6, 2);
          ctx.fillRect(sx + 2, sy + 15, 6, 2);
        },
      },
      {
        label: 'Píer 12/01',
        drawIcon: (ctx, cx, cy, t) => {
          // Molly + Birthday cake with blue candles
          if (!this.drawAtlasSprite(ctx, 'molly_idle', cx - 24, cy - 16, t, 0.85)) {
            ctx.fillStyle = ENDESGA32.panel;
            ctx.fillRect(cx - 20, cy - 4, 12, 12);
            ctx.fillStyle = ENDESGA32.gold;
            ctx.fillRect(cx - 17, cy, 2, 2);
            ctx.fillRect(cx - 13, cy, 2, 2);
          }
          if (!this.drawAtlasSprite(ctx, 'bolo_12jan_idle', cx + 2, cy - 12, t, 0.9)) {
            ctx.fillStyle = ENDESGA32.sandLight;
            ctx.fillRect(cx + 4, cy - 2, 16, 10);
            ctx.fillStyle = ENDESGA32.blossom;
            ctx.fillRect(cx + 4, cy - 2, 16, 3);
            ctx.fillStyle = ENDESGA32.cyanGlow;
            ctx.fillRect(cx + 7, cy - 6, 2, 4);
            ctx.fillRect(cx + 15, cy - 6, 2, 4);
            ctx.fillStyle = ENDESGA32.gold;
            ctx.fillRect(cx + 7, cy - 8, 2, 2);
            ctx.fillRect(cx + 15, cy - 8, 2, 2);
          }
        },
      },
    ];
  }

  private render(now: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const elapsed = Math.max(0, now - this.startTime);

    // 1. Full Night Sky Backdrop (y ∈ [0, 480], bottom [414, 480] stays dark starry sky)
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Subtle deep night gradient bands above desk
    ctx.fillStyle = '#1e1930';
    ctx.fillRect(0, 84, VIEW_W, 180);
    ctx.fillStyle = ENDESGA32.panel;
    for (let x = 0; x < VIEW_W; x += 2) {
      if ((x & 2) === 0) ctx.fillRect(x, 260, 1, 4);
    }

    // Twinkling background stars across upper sky & lower safe area
    for (const s of this.stars) {
      if (s.y > 88 && s.y < 395 && s.x > 34 && s.x < 236) continue;
      const tw = Math.sin(elapsed * s.speed + s.phase);
      if (tw > -0.25) {
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, tw > 0.72 ? 2 : 1, 1);
      }
    }

    // 2. Clean Pixel Title in Upper Night Sky (Safe Zone x ∈ [28, 242], y ∈ [36, 78])
    const title1 = 'Quando o Mar Acende';
    const w1 = this.measurePixelText(title1, 2);
    const x1 = Math.max(SAFE_LEFT, Math.floor((VIEW_W - w1) / 2));
    this.drawPixelText(ctx, title1, x1, 40, ENDESGA32.gold, 2, ENDESGA32.bark);

    const title2 = '12 de Janeiro';
    const w2 = this.measurePixelText(title2, 2);
    const x2 = Math.max(SAFE_LEFT, Math.floor((VIEW_W - w2) / 2));
    this.drawPixelText(ctx, title2, x2, 58, ENDESGA32.cyanGlow, 2, ENDESGA32.seaDeep);

    // 3. Night Window Frame (x ∈ [34, 236], y ∈ [82, 240])
    this.renderNightWindow(ctx, elapsed);

    // 4. Room Desk Backdrop & Warm Desk Lamp (y ∈ [240, 406])
    this.renderRoomAndDesk(ctx, elapsed);

    // 5. Bruno at Laptop + Coffee Mug + Molly on Desk
    this.renderBrunoAndLaptop(ctx, elapsed);
    if (!this.deskReady) {
      this.renderCoffeeMug(ctx, elapsed);
    }
    this.renderMollyOnDesk(ctx, elapsed);

    // 6. Animated Thought Puffs & Cycling 7-Reference Thought Bubble
    this.renderThoughtBubble(ctx, elapsed);
  }

  private renderNightWindow(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const wx = 36;
    const wy = 82;
    const ww = 198;
    const wh = 158;

    // Outer wood window frame
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
    ctx.fillStyle = ENDESGA32.woodDark;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = ENDESGA32.sandShadow;
    ctx.fillRect(wx + 1, wy + 1, ww - 2, 2);
    ctx.fillRect(wx + 1, wy + 1, 2, wh - 2);

    // Inner glass pane
    const gx = wx + 5;
    const gy = wy + 5;
    const gw = ww - 10; // 188 (x: 41..229)
    const gh = wh - 10; // 148 (y: 87..235)
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(gx, gy, gw, gh);

    // Horizon dither sky inside window
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(gx, gy + 66, gw, 44);
    for (let y = gy + 58; y < gy + 66; y += 2) {
      for (let x = gx + ((y >> 1) & 1); x < gx + gw; x += 2) {
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Stars inside window
    for (const s of this.stars) {
      if (s.x < gx + 4 || s.x > gx + gw - 4 || s.y < gy + 4 || s.y > gy + 96) continue;
      if (Math.sin(elapsed * s.speed + s.phase) > 0.1) {
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, 1, 1);
      }
    }

    // Crescent Moon (left sky of window: x = 58, y = 104)
    const mx = gx + 16;
    const my = gy + 16;
    ctx.fillStyle = ENDESGA32.amber;
    ctx.fillRect(mx + 2, my, 8, 12);
    ctx.fillRect(mx, my + 2, 12, 8);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(mx + 2, my + 1, 7, 10);
    ctx.fillRect(mx + 1, my + 2, 9, 8);
    // Cut out crescent shadow
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(mx + 6, my + 1, 6, 8);
    ctx.fillRect(mx + 5, my + 2, 7, 6);

    // Distant rocky headland & Lighthouse on left (x = 46..82, y = 148..198)
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(gx, gy + 94, 42, 18);
    ctx.fillRect(gx, gy + 90, 28, 6);
    // Lighthouse tower
    const lx = gx + 10;
    const ly = gy + 58;
    ctx.fillStyle = ENDESGA32.mistMid;
    ctx.fillRect(lx, ly + 8, 8, 26);
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillRect(lx + 1, ly + 10, 5, 6);
    ctx.fillRect(lx + 1, ly + 22, 5, 6);
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(lx + 1, ly + 16, 6, 6);
    ctx.fillRect(lx - 1, ly + 2, 10, 4);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(lx + 1, ly + 5, 6, 4);

    // Sweeping lighthouse beam
    const beamPhase = (Math.sin(elapsed / 1400) + 1) * 0.5;
    const beamLen = 40 + Math.round(beamPhase * 68);
    for (let dx = 0; dx < beamLen; dx++) {
      const spread = Math.floor(dx / 12) + 1;
      for (let dy = -spread; dy <= spread; dy++) {
        if (((dx + dy) & 1) === 0 && dx % 3 !== 0) {
          ctx.fillStyle = dx < 22 ? 'rgba(254, 231, 97, 0.35)' : 'rgba(254, 174, 52, 0.16)';
          ctx.fillRect(lx + 8 + dx, ly + 7 + Math.round(dy * 0.6), 1, 1);
        }
      }
    }

    // Bioluminescent Sea (y = 197..235 inside window)
    const seaY = gy + 110;
    const seaH = gh - 110;
    ctx.fillStyle = ENDESGA32.seaDeep;
    ctx.fillRect(gx, seaY, gw, seaH);

    // Animated glowing #2ce8f5 bioluminescent wave crests
    const waveShift = Math.floor(elapsed / 180);
    for (let row = 0; row < seaH; row += 5) {
      const y = seaY + row + 2;
      for (let x = gx + 2; x < gx + gw - 10; x += 14) {
        const offset = (x + row * 7 + waveShift * (row % 2 === 0 ? 1 : -1)) % gw;
        const wxPos = gx + ((offset + gw) % (gw - 12));
        ctx.fillStyle = row < 10 ? ENDESGA32.seaBright : ENDESGA32.cyanGlow;
        ctx.fillRect(wxPos, y, 8, 1);
        if (((x + row) & 3) === 0) {
          ctx.fillStyle = ENDESGA32.white;
          ctx.fillRect(wxPos + 2, y, 2, 1);
        }
      }
    }

    // Window vertical mullion behind upper-right corner only & crisp sill
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(gx, gy + gh - 2, gw, 2);
    ctx.fillStyle = ENDESGA32.sandShadow;
    ctx.fillRect(wx - 3, wy + wh, ww + 6, 4);
    ctx.fillStyle = ENDESGA32.woodDark;
    ctx.fillRect(wx - 3, wy + wh + 4, ww + 6, 3);
  }

  private renderRoomAndDesk(ctx: CanvasRenderingContext2D, elapsed: number): void {
    // Desk wooden top (x ∈ [28, 242], y ∈ [330, 368])
    const dx = SAFE_LEFT;
    const dy = 330;
    const dw = SAFE_RIGHT - SAFE_LEFT; // 214

    // Desk drop shadow & legs (inside y <= 406)
    ctx.fillStyle = '#120f1d';
    ctx.fillRect(dx + 8, dy + 38, 14, 38);
    ctx.fillRect(dx + dw - 22, dy + 38, 14, 38);
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(dx + 6, dy + 34, dw - 12, 8);

    // Desk slab
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(dx - 1, dy - 1, dw + 2, 36);
    ctx.fillStyle = ENDESGA32.woodDark;
    ctx.fillRect(dx, dy, dw, 34);
    ctx.fillStyle = ENDESGA32.sandShadow;
    ctx.fillRect(dx + 1, dy + 1, dw - 2, 12);
    ctx.fillStyle = ENDESGA32.sandWarm;
    ctx.fillRect(dx + 2, dy + 1, dw - 4, 3);

    // Subtle wood plank seams
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(dx + 1, dy + 13, dw - 2, 2);
    ctx.fillRect(dx + 72, dy + 15, 2, 18);
    ctx.fillRect(dx + 154, dy + 15, 2, 18);

    // Warm Amber Desk Lamp on left (x = 34..62, y = 264..332)
    const lx = 36;
    const ly = 264;
    // Lamp glow cone onto desk
    const glowFlicker = Math.sin(elapsed / 320) > 0;
    for (let row = 0; row < 48; row++) {
      const halfW = 8 + Math.floor(row * 0.65);
      for (let ox = -halfW; ox <= halfW; ox++) {
        if (((ox + row) & 1) === 0 && (row < 24 || (ox & 2) === 0)) {
          ctx.fillStyle =
            row < 18
              ? 'rgba(254, 231, 97, 0.18)'
              : glowFlicker
                ? 'rgba(254, 174, 52, 0.12)'
                : 'rgba(254, 174, 52, 0.09)';
          const px = lx + 16 + ox;
          const py = ly + 20 + row;
          if (px >= SAFE_LEFT && px < SAFE_RIGHT) ctx.fillRect(px, py, 1, 1);
        }
      }
    }

    // Lamp base & articulated neck
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(lx, ly + 62, 16, 6);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(lx + 1, ly + 63, 14, 4);
    ctx.fillStyle = ENDESGA32.mistMid;
    ctx.fillRect(lx + 3, ly + 63, 6, 1);
    // Arm
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(lx + 4, ly + 34, 3, 29);
    ctx.fillRect(lx + 6, ly + 10, 3, 26);
    ctx.fillRect(lx + 8, ly + 8, 8, 3);
    // Shade
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(lx + 11, ly + 6, 14, 12);
    ctx.fillStyle = ENDESGA32.alertOrange;
    ctx.fillRect(lx + 12, ly + 7, 12, 9);
    ctx.fillStyle = ENDESGA32.amber;
    ctx.fillRect(lx + 13, ly + 8, 9, 6);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(lx + 14, ly + 15, 8, 3);
  }

  private renderBrunoAndLaptop(ctx: CanvasRenderingContext2D, elapsed: number): void {
    const typingPhase = Math.floor(elapsed / 210) % 2;

    if (this.deskReady && this.deskImg.complete && this.deskImg.naturalWidth >= 256) {
      // 256x256 (or 512x512 HD) sheet: (0,0) Bruno pose 1, (128,0) Bruno pose 2.
      // Crop cleanly at y=16..107 (right at the bottom of the laptop base) so there is no desk-on-desk rim.
      const deskScale = this.deskImg.naturalWidth / 256;
      const sx = (typingPhase === 0 ? 0 : 128) + 6;
      const dx = 52;
      const dy = 259;
      const dw = 100;
      const dh = 80;

      // Subtle cyan screen ambient glow behind/around laptop
      const glowAlpha = Math.sin(elapsed / 280) > 0 ? 0.14 : 0.09;
      ctx.fillStyle = `rgba(44, 232, 245, ${glowAlpha})`;
      ctx.fillRect(102, 304, 48, 34);

      ctx.drawImage(this.deskImg, sx * deskScale, 16 * deskScale, 114 * deskScale, 91 * deskScale, dx, dy, dw, dh);

      // Subtle animated code sparks floating above the Nano Banana laptop screen
      const sparkStep = Math.floor(elapsed / 220);
      const sparkColors = [ENDESGA32.cyanGlow, ENDESGA32.gold, ENDESGA32.white];
      for (let i = 0; i < 3; i++) {
        const lift = (sparkStep + i * 2) % 8;
        const px = 114 + i * 9 + ((sparkStep + i) % 2);
        const py = 310 - lift;
        ctx.fillStyle = sparkColors[(i + sparkStep) % sparkColors.length];
        ctx.fillRect(px, py, i === 1 ? 2 : 1, 1);
      }
      return;
    }

    // Fallback: Rich pixel-clustered Bruno in red cat-print hoodie + glasses reflecting cyan screen
    const bx = 66;
    const by = 248;

    // Chair back behind Bruno
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx - 2, by + 28, 16, 48);
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(bx, by + 30, 12, 44);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(bx + 2, by + 32, 4, 38);

    // Hoodie torso & hood (red with cat-print motif & white drawstrings)
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx + 8, by + 30, 38, 48);
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(bx + 10, by + 32, 34, 44);
    ctx.fillStyle = ENDESGA32.soulRed;
    ctx.fillRect(bx + 13, by + 32, 26, 36);
    ctx.fillStyle = ENDESGA32.alertOrange;
    ctx.fillRect(bx + 22, by + 34, 14, 14);
    // White hoodie drawstrings
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillRect(bx + 25, by + 36, 2, 12);
    ctx.fillRect(bx + 31, by + 36, 2, 10);
    // Little cat-face print on hoodie chest
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx + 19, by + 51, 9, 7);
    ctx.fillRect(bx + 19, by + 49, 2, 2);
    ctx.fillRect(bx + 26, by + 49, 2, 2);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(bx + 21, by + 53, 1, 1);
    ctx.fillRect(bx + 25, by + 53, 1, 1);

    // Head & dark hair (tilted slightly right toward laptop)
    const headBob = typingPhase === 1 ? 1 : 0;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx + 13, by + 4 + headBob, 26, 28);
    ctx.fillStyle = ENDESGA32.skinShadow;
    ctx.fillRect(bx + 16, by + 12 + headBob, 20, 18);
    ctx.fillStyle = ENDESGA32.skin;
    ctx.fillRect(bx + 18, by + 12 + headBob, 17, 15);
    // Hair cluster
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx + 14, by + 5 + headBob, 23, 10);
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(bx + 15, by + 7 + headBob, 18, 7);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(bx + 17, by + 7 + headBob, 7, 2);
    // Glasses reflecting cyan screen light
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx + 22, by + 16 + headBob, 13, 6);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    ctx.fillRect(bx + 24, by + 17 + headBob, 4, 4);
    ctx.fillRect(bx + 30, by + 17 + headBob, 4, 4);
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillRect(bx + 25, by + 17 + headBob, 1, 2);
    ctx.fillRect(bx + 31, by + 17 + headBob, 1, 2);

    // Animated typing forearm & hands reaching keyboard
    const armDy = typingPhase === 0 ? 0 : -2;
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(bx + 26, by + 58, 22, 10);
    ctx.fillStyle = ENDESGA32.soulRed;
    ctx.fillRect(bx + 28, by + 58, 18, 6);
    ctx.fillStyle = ENDESGA32.skin;
    ctx.fillRect(bx + 46, by + 60 + armDy, 6, 5);
    ctx.fillRect(bx + 49, by + 62 - armDy, 5, 4);

    // Fallback: Open Glowing Laptop on Desk
    const lx = 114;
    const ly = 294;
    ctx.fillStyle = 'rgba(44, 232, 245, 0.14)';
    ctx.fillRect(lx - 10, ly - 4, 48, 38);

    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(lx + 10, ly - 2, 34, 34);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(lx + 11, ly, 32, 30);
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(lx + 14, ly + 3, 26, 24);

    const scroll = Math.floor(elapsed / 240) % 5;
    const codeColors = [ENDESGA32.cyanGlow, ENDESGA32.gold, ENDESGA32.healGreen, ENDESGA32.blossom, ENDESGA32.white];
    for (let row = 0; row < 6; row++) {
      const len = 8 + ((row * 7 + scroll * 3) % 14);
      ctx.fillStyle = codeColors[(row + scroll) % codeColors.length];
      ctx.fillRect(lx + 16, ly + 5 + row * 3, len, 2);
    }
    if (Math.floor(elapsed / 320) % 2 === 0) {
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(lx + 26, ly + 23, 3, 2);
    }

    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(lx - 1, ly + 30, 44, 7);
    ctx.fillStyle = ENDESGA32.mistMid;
    ctx.fillRect(lx, ly + 31, 42, 5);
    ctx.fillStyle = ENDESGA32.mistLight;
    ctx.fillRect(lx + 2, ly + 31, 36, 2);
    ctx.fillStyle = ENDESGA32.cyanGlow;
    ctx.fillRect(lx + 6, ly + 32, 18, 1);
  }

  private renderCoffeeMug(ctx: CanvasRenderingContext2D, elapsed: number): void {
    if (this.deskReady) return;
    const mx = 162;
    const my = 317;
    // Mug shadow
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(mx, my + 13, 14, 3);
    // Mug handle & body
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(mx - 1, my - 1, 14, 15);
    ctx.fillRect(mx + 12, my + 3, 4, 8);
    ctx.fillStyle = ENDESGA32.sandShadow;
    ctx.fillRect(mx, my, 12, 13);
    ctx.fillStyle = ENDESGA32.sandLight;
    ctx.fillRect(mx + 1, my + 1, 9, 11);
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillRect(mx + 2, my + 1, 3, 9);
    // Coffee top & small heart mark
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(mx + 1, my + 1, 10, 2);
    ctx.fillStyle = ENDESGA32.soulRed;
    ctx.fillRect(mx + 5, my + 6, 3, 2);
    ctx.fillRect(mx + 6, my + 8, 1, 1);

    // Rising animated steam pixels
    const steamTick = Math.floor(elapsed / 260);
    for (let i = 0; i < 3; i++) {
      const sy = my - 4 - ((steamTick + i * 2) % 9);
      const sx = mx + 3 + i * 3 + ((steamTick + i) % 2);
      ctx.fillStyle = sy < my - 8 ? ENDESGA32.mistMid : ENDESGA32.mistLight;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }

  private renderMollyOnDesk(ctx: CanvasRenderingContext2D, elapsed: number): void {
    if (this.deskReady && this.deskImg.complete && this.deskImg.naturalWidth >= 256) {
      // 256x256 (or 512x512 HD) sheet: (0,128) Molly + ceramic mug + glowing cyan bottle.
      // Crop y=30..97 (sy=158, sh=67) so Molly rests directly on the main desk without lower table legs.
      const deskScale = this.deskImg.naturalWidth / 256;
      const dx = 150;
      const dy = 290;
      const dw = 88;
      const dh = 51;
      ctx.drawImage(this.deskImg, 4 * deskScale, 158 * deskScale, 116 * deskScale, 67 * deskScale, dx, dy, dw, dh);

      // Subtle animated steam wisps over Molly's Nano Banana mug (~x=159, y=318)
      const steamTick = Math.floor(elapsed / 260);
      for (let i = 0; i < 2; i++) {
        const sy = 315 - ((steamTick + i * 3) % 8);
        const sx = 158 + i * 3 + ((steamTick + i) % 2);
        ctx.fillStyle = sy < 310 ? ENDESGA32.mistMid : ENDESGA32.mistLight;
        ctx.fillRect(sx, sy, 1, 2);
      }

      // Subtle pulsing bioluminescent cyan bottle shimmer (~x=171, y=332)
      const bottlePulse = Math.sin(elapsed / 240) > 0;
      ctx.fillStyle = bottlePulse ? 'rgba(44, 232, 245, 0.28)' : 'rgba(44, 232, 245, 0.14)';
      ctx.fillRect(168, 328, 7, 10);
      if (bottlePulse) {
        ctx.fillStyle = ENDESGA32.white;
        ctx.fillRect(171, 331, 1, 1);
      }
      return;
    }

    const mx = 182;
    const my = 274;

    // Fallback: Animated swishing tail behind/beside Molly
    const tailWag = Math.round(Math.sin(elapsed / 320) * 3);
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(mx + 38, my + 38 + tailWag, 12, 6);
    ctx.fillRect(mx + 44, my + 30 + tailWag, 6, 10);
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(mx + 39, my + 39 + tailWag, 10, 4);
    ctx.fillRect(mx + 45, my + 31 + tailWag, 4, 9);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(mx + 45, my + 31 + tailWag, 1, 6);

    // Multi-tone shaded pixel-clustered Molly (black cat with #262b44/#3a4466/#5a6988 + #fee761 rim + big yellow eyes + red collar)
    // Ground contact shadow
    ctx.fillStyle = ENDESGA32.bark;
    ctx.fillRect(mx + 4, my + 56, 38, 4);

    // Body silhouette & multi-tone fur
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(mx + 8, my + 24, 30, 34);
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(mx + 10, my + 26, 26, 30);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(mx + 12, my + 28, 18, 22);
    ctx.fillStyle = ENDESGA32.mistDark;
    ctx.fillRect(mx + 14, my + 30, 8, 14);
    // Warm lamp rim-light on left side of Molly
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(mx + 10, my + 28, 1, 18);

    // Paws tucked neatly on desk
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(mx + 11, my + 51, 9, 6);
    ctx.fillRect(mx + 25, my + 51, 9, 6);
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(mx + 12, my + 52, 7, 4);
    ctx.fillRect(mx + 26, my + 52, 7, 4);

    // Red collar + gold bell tag
    ctx.fillStyle = ENDESGA32.crimsonDark;
    ctx.fillRect(mx + 12, my + 28, 20, 4);
    ctx.fillStyle = ENDESGA32.soulRed;
    ctx.fillRect(mx + 13, my + 28, 16, 2);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(mx + 20, my + 31, 4, 4);

    // Head & pointed ears
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(mx + 9, my + 6, 26, 23);
    ctx.fillRect(mx + 9, my + 1, 7, 7);
    ctx.fillRect(mx + 28, my + 1, 7, 7);
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(mx + 11, my + 8, 22, 19);
    ctx.fillRect(mx + 10, my + 3, 5, 6);
    ctx.fillRect(mx + 29, my + 3, 5, 6);
    // Pink inner ears
    ctx.fillStyle = ENDESGA32.blossom;
    ctx.fillRect(mx + 12, my + 5, 2, 3);
    ctx.fillRect(mx + 30, my + 5, 2, 3);
    // Forehead highlight & rim light
    ctx.fillStyle = ENDESGA32.slate;
    ctx.fillRect(mx + 14, my + 9, 14, 7);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(mx + 11, my + 9, 1, 12);

    // Big yellow eyes (blinking every ~3.4s)
    const blink = (elapsed % 3400) > 3220;
    if (blink) {
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(mx + 13, my + 18, 5, 1);
      ctx.fillRect(mx + 25, my + 18, 5, 1);
    } else {
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(mx + 13, my + 14, 5, 6);
      ctx.fillRect(mx + 25, my + 14, 5, 6);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(mx + 15, my + 15, 2, 4);
      ctx.fillRect(mx + 27, my + 15, 2, 4);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(mx + 14, my + 15, 1, 1);
      ctx.fillRect(mx + 26, my + 15, 1, 1);
    }
    // Tiny pink nose
    ctx.fillStyle = ENDESGA32.blossom;
    ctx.fillRect(mx + 20, my + 21, 3, 2);
  }

  private renderThoughtBubble(ctx: CanvasRenderingContext2D, elapsed: number): void {
    if (this.vignettes.length === 0) return;
    const safeElapsed = Math.max(0, elapsed);
    const rawIdx = Math.floor(safeElapsed / VIGNETTE_DURATION_MS);
    const idx = ((rawIdx % this.vignettes.length) + this.vignettes.length) % this.vignettes.length;
    const vig = this.vignettes[idx];
    if (!vig) return;
    const phaseMs = safeElapsed % VIGNETTE_DURATION_MS;
    const bob = Math.round(Math.sin(safeElapsed / 420) * 1.5);

    // Rising thought puffs (o -> O) from Bruno's head up to the bubble
    const puffWave = (elapsed / 400) % 2;
    const p1y = 240 - Math.round(Math.sin(puffWave * Math.PI) * 1);
    const p2y = 223 - Math.round(Math.cos(puffWave * Math.PI) * 1);

    const drawPuff = (px: number, py: number, r: number) => {
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px - r - 1, py - r, r * 2 + 2, r * 2);
      ctx.fillRect(px - r, py - r - 1, r * 2, r * 2 + 2);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px - r, py - r, r * 2, r * 2);
      ctx.fillStyle = ENDESGA32.mistLight;
      ctx.fillRect(px - r + 1, py + r - 1, r * 2 - 1, 1);
    };

    drawPuff(92, p1y, 3);
    drawPuff(101, p2y, 5);

    // Cloud thought bubble inside window & safe zone (x ∈ [80, 220], y ∈ [109, 203])
    const bx = 82;
    const by = 118 + bob;
    const bw = 136;
    const bh = 80;

    // Cloud puffs outline (#181425)
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx - 2, by + 6, bw + 4, bh - 12);
    ctx.fillRect(bx + 8, by - 2, bw - 16, bh + 4);
    ctx.fillRect(bx + 18, by - 7, 38, 12);
    ctx.fillRect(bx + 62, by - 9, 44, 14);
    ctx.fillRect(bx + 102, by - 4, 24, 12);
    ctx.fillRect(bx + 18, by + bh - 5, 44, 10);
    ctx.fillRect(bx + 72, by + bh - 5, 44, 10);

    // Cloud interior fill (#ffffff with #c0cbdc lower shading)
    ctx.fillStyle = ENDESGA32.white;
    ctx.fillRect(bx, by + 6, bw, bh - 12);
    ctx.fillRect(bx + 10, by, bw - 20, bh);
    ctx.fillRect(bx + 20, by - 5, 34, 10);
    ctx.fillRect(bx + 64, by - 7, 40, 12);
    ctx.fillRect(bx + 104, by - 2, 20, 10);
    ctx.fillRect(bx + 20, by + bh - 4, 40, 7);
    ctx.fillRect(bx + 74, by + bh - 4, 40, 7);

    ctx.fillStyle = ENDESGA32.mistLight;
    ctx.fillRect(bx + 12, by + bh - 4, bw - 24, 3);

    // Dark pixel vignette frame inside thought bubble
    const vx = bx + 10;
    const vy = by + 7;
    const vw = bw - 20; // 116
    const vh = 46;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(vx, vy, vw, vh);
    ctx.fillStyle = ENDESGA32.panel;
    ctx.fillRect(vx + 1, vy + 1, vw - 2, vh - 2);

    // Fade-pop transition for vignette icon (first 160ms)
    if (phaseMs > 90) {
      vig.drawIcon(ctx, vx + Math.floor(vw / 2), vy + Math.floor(vh / 2), elapsed);
    } else {
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillRect(vx + Math.floor(vw / 2) - 2, vy + Math.floor(vh / 2) - 2, 4, 4);
    }

    // Crisp caption centered below vignette
    const capW = this.measurePixelText(vig.label, 1);
    const capX = bx + Math.floor((bw - capW) / 2);
    this.drawPixelText(ctx, vig.label, capX, by + 58, ENDESGA32.bg, 1);

    // Small 7-dot progress indicator inside lower rim of bubble
    const dotsW = this.vignettes.length * 6 - 2;
    const dotsX = bx + Math.floor((bw - dotsW) / 2);
    for (let i = 0; i < this.vignettes.length; i++) {
      ctx.fillStyle = i === idx ? ENDESGA32.seaDeep : ENDESGA32.mistMid;
      ctx.fillRect(dotsX + i * 6, by + 69, i === idx ? 4 : 2, 2);
    }
  }
}
