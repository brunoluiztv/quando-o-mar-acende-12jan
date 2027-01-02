import atlasMeta from '../generated/characters_atlas.json';
import { ENDESGA32 } from '../engine/palette';
import { drawUiFx } from '../engine/uiFxSprites';

interface AtlasFrame {
  x: number;
  y: number;
  w: number;
  h: number;
}

const atlasImg = new Image();
atlasImg.src = 'assets/sprites/characters_atlas.webp';

const FRAMES = atlasMeta.frames as Record<string, AtlasFrame[]>;
const ATLAS_SCALE = (atlasMeta as { scale?: number }).scale || 1;

const FALLBACK_KEYS: Record<string, string> = {
  soren_fly: 'soren_idle',
  nathalia_dance_down: 'nathalia_idle_down',
  bico_metal_idle: 'ezylryb_idle',
  jacob_lobo_idle: 'jacob_idle',
  caetano_astra_idle: 'alvaro_astra_idle',
  astra_baterista_idle: 'alvaro_astra_idle',
  astra_guitarrista_idle: 'alvaro_astra_idle',
  milena_qeva_idle: 'isabela_astra_idle',
  conrad_qeva_idle: 'alvaro_astra_idle',
  vitor_qeva_idle: 'alvaro_astra_idle',
};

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
    dance?: boolean;
    dir?: 'down' | 'up' | 'left' | 'right';
    near?: boolean;
    icon?: string;
    noShadow?: boolean;
  } = {},
): void {
  const px = Math.round(x);
  const py = Math.round(y);
  const dir = opts.dir || 'down';
  const frameIdx = Math.floor(timeMs / (opts.moving ? 130 : 280)) % 4;

  let key = `${kind}_idle`;
  if (kind === 'nathalia_dance_down' || (kind === 'nathalia' && opts.dance)) {
    key = 'nathalia_dance_down';
  } else if (kind === 'nathalia') {
    key = opts.moving ? `nathalia_walk_${dir}` : `nathalia_idle_${dir}`;
  } else if (kind === 'soren') {
    if (opts.moving) {
      const flyKey = `soren_fly_${dir}`;
      key = FRAMES[flyKey] ? flyKey : 'soren_fly';
    } else if (opts.dir) {
      const idleKey = `soren_idle_${dir}`;
      key = FRAMES[idleKey] ? idleKey : 'soren_idle';
    } else {
      key = 'soren_idle';
    }
  } else if (FRAMES[kind]) {
    key = kind;
  }

  if (!FRAMES[key]) {
    key = FALLBACK_KEYS[key] && FRAMES[FALLBACK_KEYS[key]] ? FALLBACK_KEYS[key] : 'prop_generic_idle';
  }

  const list = FRAMES[key] || FRAMES.prop_generic_idle;
  const f = list[frameIdx % list.length];
  const drawW = f.w / ATLAS_SCALE;
  const drawH = f.h / ATLAS_SCALE;
  const drawX = px - Math.floor((drawW - 16) / 2);
  const drawY = py - (drawH - 16);

  // Soft tapered 2-tier oval ground shadow
  if (!opts.noShadow) {
    ctx.fillStyle = 'rgba(24, 20, 37, 0.30)';
    ctx.fillRect(px + 3, py + 12, 10, 1);
    ctx.fillRect(px + 2, py + 13, 12, 3);
    ctx.fillRect(px + 3, py + 16, 10, 1);
    ctx.fillStyle = 'rgba(24, 20, 37, 0.48)';
    ctx.fillRect(px + 4, py + 14, 8, 2);
  }

  if (atlasImg.complete && atlasImg.naturalWidth > 0) {
    if (kind === 'gift' && opts.opened) {
      ctx.globalAlpha = 0.55;
    }
    if (key === 'soren_fly' && dir === 'left') {
      ctx.save();
      ctx.translate(drawX + drawW, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(atlasImg, f.x, f.y, f.w, f.h, 0, 0, drawW, drawH);
      ctx.restore();
    } else {
      ctx.drawImage(atlasImg, f.x, f.y, f.w, f.h, drawX, drawY, drawW, drawH);
    }
    ctx.globalAlpha = 1;
  }

  if (opts.near) {
    const bob = Math.round(Math.sin(timeMs / 180) * 1.5);
    const badge =
      opts.icon === 'music'
        ? 'badge_music'
        : opts.icon === 'gift'
          ? 'badge_gift'
          : opts.icon === 'camera'
            ? 'badge_camera'
            : opts.icon === 'inspect'
              ? 'badge_inspect'
              : 'badge_talk';
    if (drawUiFx(ctx, badge, px + 2, drawY - 13 + bob, 12, 12)) return;
    const bx = px + 3;
    const by = drawY - 12 + bob;
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(bx, by, 10, 10);
    ctx.strokeStyle = ENDESGA32.gold;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, 9, 9);
    ctx.fillStyle =
      opts.icon === 'music'
        ? ENDESGA32.cyanGlow
        : opts.icon === 'gift'
          ? ENDESGA32.blossom
          : opts.icon === 'camera'
            ? ENDESGA32.healGreen
            : ENDESGA32.gold;
    ctx.fillRect(bx + 4, by + 2, 2, 4);
    ctx.fillRect(bx + 4, by + 7, 2, 1);
  }
}
