import { ENDESGA32 } from '../engine/palette';

export function drawOverworldCharacter(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  timeMs: number,
  opened = false,
): void {
  const bob = Math.round(Math.sin(timeMs / 240 + x * 0.1) * 1);
  const px = Math.round(x);
  const py = Math.round(y);

  switch (kind) {
    case 'nathalia': {
      // Shadow
      ctx.fillStyle = 'rgba(24,20,37,0.5)';
      ctx.fillRect(px + 2, py + 21, 12, 3);
      // Legs
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(px + 4, py + 16, 3, 6);
      ctx.fillRect(px + 9, py + 16, 3, 6);
      // Summer linen top
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.fillRect(px + 3, py + 9 + bob, 10, 8);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillRect(px + 11, py + 11 + bob, 3, 5); // biotech satchel accent
      // Head & dark hair
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 3, py + 1 + bob, 10, 9);
      ctx.fillStyle = ENDESGA32.skin;
      ctx.fillRect(px + 5, py + 4 + bob, 6, 5);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 6, py + 6 + bob, 1, 2);
      ctx.fillRect(px + 9, py + 6 + bob, 1, 2);
      break;
    }
    case 'soren': {
      const hover = Math.round(Math.sin(timeMs / 180) * 2);
      ctx.fillStyle = 'rgba(24,20,37,0.4)';
      ctx.fillRect(px + 3, py + 18, 10, 3);
      ctx.fillStyle = ENDESGA32.sandWarm;
      ctx.fillRect(px + 3, py + 6 + hover, 10, 11);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px + 5, py + 8 + hover, 6, 8);
      ctx.fillStyle = ENDESGA32.mistLight; // Ga'Hoole helmet
      ctx.fillRect(px + 3, py + 2 + hover, 10, 4);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 7, py + 1 + hover, 2, 4);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 5, py + 6 + hover, 2, 2);
      ctx.fillRect(px + 9, py + 6 + hover, 2, 2);
      break;
    }
    case 'bruno': {
      // Glasses, curly hair, full beard, red cat hoodie, black pants, red All Stars
      ctx.fillStyle = 'rgba(24,20,37,0.5)';
      ctx.fillRect(px + 2, py + 21, 12, 3);
      // Red All Stars with white toe cap
      ctx.fillStyle = ENDESGA32.soulRed;
      ctx.fillRect(px + 3, py + 20, 4, 3);
      ctx.fillRect(px + 9, py + 20, 4, 3);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px + 6, py + 21, 1, 2);
      ctx.fillRect(px + 12, py + 21, 1, 2);
      // Black pants
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 4, py + 15, 3, 5);
      ctx.fillRect(px + 9, py + 15, 3, 5);
      // Red hoodie with cat graphic
      ctx.fillStyle = ENDESGA32.soulRed;
      ctx.fillRect(px + 2, py + 8 + bob, 12, 8);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 6, py + 10 + bob, 4, 4); // cat silhouette
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 7, py + 11 + bob, 1, 1);
      ctx.fillRect(px + 9, py + 11 + bob, 1, 1);
      // Curly dark hair + face + glasses + beard
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 2, py + bob, 12, 9);
      ctx.fillStyle = ENDESGA32.skin;
      ctx.fillRect(px + 5, py + 3 + bob, 6, 4);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 5, py + 4 + bob, 2, 2); // glasses
      ctx.fillRect(px + 9, py + 4 + bob, 2, 2);
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 4, py + 6 + bob, 8, 3); // full beard
      break;
    }
    case 'molly': {
      // Black cat with bright yellow eyes!
      const wag = Math.round(Math.sin(timeMs / 210) * 2);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 3, py + 7, 10, 7);
      ctx.fillRect(px + 4, py + 3, 8, 6);
      // Ears
      ctx.fillRect(px + 4, py + 1, 2, 2);
      ctx.fillRect(px + 10, py + 1, 2, 2);
      // Tail
      ctx.fillRect(px + 13, py + 6 + wag, 2, 4);
      // Bright yellow eyes
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 5, py + 5, 2, 2);
      ctx.fillRect(px + 9, py + 5, 2, 2);
      // Tiny red ribbon collar
      ctx.fillStyle = ENDESGA32.soulRed;
      ctx.fillRect(px + 5, py + 8, 6, 1);
      break;
    }
    case 'gift': {
      ctx.fillStyle = opened ? ENDESGA32.slate : ENDESGA32.soulRed;
      ctx.fillRect(px + 2, py + 4, 12, 10);
      ctx.fillStyle = opened ? ENDESGA32.cyanGlow : ENDESGA32.gold;
      ctx.fillRect(px + 7, py + 4, 2, 10);
      ctx.fillRect(px + 2, py + 8, 12, 2);
      if (!opened) {
        ctx.fillRect(px + 5, py + 2 + bob, 6, 2);
      }
      break;
    }
    case 'save_point': {
      ctx.fillStyle = bob > 0 ? ENDESGA32.gold : ENDESGA32.amber;
      ctx.fillRect(px + 7, py + 2, 2, 12);
      ctx.fillRect(px + 2, py + 7, 12, 2);
      ctx.fillRect(px + 5, py + 5, 6, 6);
      break;
    }
    case 'future_friend': {
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(px + 4, py + 7, 8, 14);
      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(px + 5, py + 2, 6, 5);
      // Warm glowing lantern
      ctx.fillStyle = ENDESGA32.amber;
      ctx.fillRect(px + 12, py + 11 + bob, 3, 4);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 13, py + 12 + bob, 1, 2);
      break;
    }
    default: {
      // Generic expressive NPC / prop
      ctx.fillStyle = kind === 'rowlet' ? ENDESGA32.sandLight : kind === 'bandas' ? ENDESGA32.seaBright : kind === 'romeu_julieta' ? ENDESGA32.plum : ENDESGA32.amber;
      ctx.fillRect(px + 3, py + 6 + bob, 10, 14);
      ctx.fillStyle = ENDESGA32.skin;
      ctx.fillRect(px + 5, py + 2 + bob, 6, 5);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 6, py + 4 + bob, 1, 1);
      ctx.fillRect(px + 9, py + 4 + bob, 1, 1);
      break;
    }
  }
}
