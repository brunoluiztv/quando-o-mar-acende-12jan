import atlasMeta from '../generated/characters_atlas.json';
import { ENDESGA32 } from '../engine/palette';

interface AtlasFrame {
  x: number;
  y: number;
  w: number;
  h: number;
}

const atlasImg = new Image();
atlasImg.src = 'assets/sprites/characters_atlas.webp';

const FRAMES = atlasMeta.frames as Record<string, AtlasFrame[]>;

export function drawOverworldCharacter(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  timeMs: number,
  opts: {
    opened?: boolean;
    giftIndex?: number;
    moving?: boolean;
    dir?: 'down' | 'up' | 'left' | 'right';
    near?: boolean;
    icon?: string;
  } = {},
): void {
  const px = Math.round(x);
  const py = Math.round(y);
  const dir = opts.dir || 'down';
  const frameIdx = Math.floor(timeMs / (opts.moving ? 130 : 280)) % 4;

  let key = `${kind}_idle`;
  if (kind === 'nathalia') {
    key = opts.moving ? `nathalia_walk_${dir}` : `nathalia_idle_${dir}`;
  } else if (!FRAMES[key]) {
    key = 'prop_generic_idle';
  }

  const list = FRAMES[key] || FRAMES.prop_generic_idle;
  const f = list[frameIdx % list.length];
  const drawW = f.w;
  const drawH = f.h;
  const drawX = px - Math.floor((drawW - 16) / 2);
  const drawY = py - (drawH - 16);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(24, 20, 37, 0.42)';
  ctx.fillRect(px + 2, py + 13, 12, 3);

  if (atlasImg.complete && atlasImg.naturalWidth > 0) {
    if (kind === 'gift' && opts.opened) {
      ctx.globalAlpha = 0.55;
    }
    ctx.drawImage(atlasImg, f.x, f.y, f.w, f.h, drawX, drawY, drawW, drawH);
    ctx.globalAlpha = 1;
  }

  if (opts.near) {
    const bob = Math.round(Math.sin(timeMs / 180) * 1.5);
    const bx = px + 3;
    const by = drawY - 12 + bob;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx, by, 10, 10);
    ctx.strokeStyle = ENDESGA32.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, 9, 9);
    ctx.fillStyle = opts.icon === 'music' ? ENDESGA32.cyanGlow : opts.icon === 'gift' ? ENDESGA32.blossom : ENDESGA32.gold;
    ctx.fillRect(bx + 4, by + 2, 2, 4);
    ctx.fillRect(bx + 4, by + 7, 2, 1);
  }
}
