import uiFxMeta from '../generated/ui_fx_meta.json';

interface FxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const img = new Image();
img.src = 'assets/sprites/ui_fx_sprites.webp';

const SPRITES = (uiFxMeta as { sprites: Record<string, FxRect> }).sprites;
const SCALE = (uiFxMeta as { scale?: number }).scale || 2;

export function isUiFxReady(): boolean {
  return img.complete && img.naturalWidth > 0;
}

/** Draws a ui_fx sprite at logical size (defaults to rect / 2). Returns false if not drawable yet. */
export function drawUiFx(
  ctx: CanvasRenderingContext2D,
  name: string,
  dx: number,
  dy: number,
  dw?: number,
  dh?: number,
): boolean {
  const r = SPRITES[name];
  if (!r || !isUiFxReady()) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, r.x, r.y, r.w, r.h, Math.round(dx), Math.round(dy), dw ?? r.w / SCALE, dh ?? r.h / SCALE);
  return true;
}
