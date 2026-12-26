import { ENDESGA32 } from '../engine/palette';

const GIFT_COLORS: Array<[string, string]> = [
  [ENDESGA32.soulRed, ENDESGA32.gold],
  [ENDESGA32.seaBright, ENDESGA32.white],
  [ENDESGA32.healGreen, ENDESGA32.gold],
  [ENDESGA32.plum, ENDESGA32.sandLight],
  [ENDESGA32.crimsonDark, ENDESGA32.amber],
  [ENDESGA32.bg, ENDESGA32.gold],
];

export function drawOverworldCharacter(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  timeMs: number,
  opts: { opened?: boolean; giftIndex?: number; moving?: boolean; dir?: 'down' | 'up' | 'left' | 'right'; near?: boolean } = {},
): void {
  const step = opts.moving ? Math.round(Math.sin(timeMs / 95) * 1.5) : 0;
  const bob = Math.round(Math.sin(timeMs / 260 + x * 0.1) * 1);
  const px = Math.round(x);
  const py = Math.round(y);

  switch (kind) {
    case 'nathalia': {
      ctx.fillStyle = 'rgba(24,20,37,0.45)';
      ctx.fillRect(px + 2, py + 20, 12, 3);
      // Shoes & jeans
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(px + 4, py + 15 + (step > 0 ? 1 : 0), 3, 6);
      ctx.fillRect(px + 9, py + 15 + (step < 0 ? 1 : 0), 3, 6);
      // Casual indie summer top + satchel
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.fillRect(px + 3, py + 8, 10, 8);
      ctx.fillStyle = ENDESGA32.woodDark;
      ctx.fillRect(px + 4, py + 8, 1, 7);
      ctx.fillStyle = ENDESGA32.cyanGlow;
      ctx.fillRect(px + 11, py + 11, 3, 4);
      // Straight dark-brown hair (no curls!) + face
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 2, py + 1, 12, 11);
      ctx.fillStyle = ENDESGA32.woodDark;
      ctx.fillRect(px + 3, py + 2, 10, 3);
      if (opts.dir !== 'up') {
        ctx.fillStyle = ENDESGA32.skin;
        ctx.fillRect(px + 5, py + 4, 6, 5);
        ctx.fillStyle = ENDESGA32.bg;
        ctx.fillRect(px + 6, py + 6, 1, 2);
        ctx.fillRect(px + 9, py + 6, 1, 2);
      }
      break;
    }
    case 'soren': {
      // Tyto alba barn owl with flapping golden-tawny wings + silver-brass helmet
      const flap = Math.round(Math.sin(timeMs / 150) * 2);
      ctx.fillStyle = 'rgba(24,20,37,0.35)';
      ctx.fillRect(px + 3, py + 18, 10, 3);
      ctx.fillStyle = ENDESGA32.sandShadow;
      ctx.fillRect(px + 1, py + 7 + flap, 3, 7);
      ctx.fillRect(px + 12, py + 7 - flap, 3, 7);
      ctx.fillStyle = ENDESGA32.sandWarm;
      ctx.fillRect(px + 3, py + 5 + bob, 10, 11);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px + 5, py + 6 + bob, 6, 8);
      ctx.fillStyle = ENDESGA32.mistLight;
      ctx.fillRect(px + 3, py + 2 + bob, 10, 4);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 7, py + 1 + bob, 2, 4);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 5, py + 6 + bob, 2, 2);
      ctx.fillRect(px + 9, py + 6 + bob, 2, 2);
      break;
    }
    case 'ezylryb': {
      // Whiskered Screech Owl: smaller, ruffled gray-brown, ear tufts
      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(px + 3, py + 6, 10, 10);
      ctx.fillStyle = ENDESGA32.mistDark;
      ctx.fillRect(px + 5, py + 8, 6, 6);
      ctx.fillStyle = ENDESGA32.slate;
      ctx.fillRect(px + 2, py + 2, 3, 3);
      ctx.fillRect(px + 11, py + 2, 3, 3);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 9, py + 6, 2, 2);
      ctx.fillStyle = ENDESGA32.crimsonDark;
      ctx.fillRect(px + 5, py + 6, 2, 1); // scarred left eye
      break;
    }
    case 'bruno': {
      // Curly hair, full beard, glasses, red hoodie with black cat, black pants, red All Stars
      ctx.fillStyle = 'rgba(24,20,37,0.5)';
      ctx.fillRect(px + 2, py + 21, 12, 3);
      ctx.fillStyle = ENDESGA32.soulRed;
      ctx.fillRect(px + 3, py + 20, 4, 3);
      ctx.fillRect(px + 9, py + 20, 4, 3);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px + 6, py + 21, 1, 2);
      ctx.fillRect(px + 12, py + 21, 1, 2);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 4, py + 15, 3, 5);
      ctx.fillRect(px + 9, py + 15, 3, 5);
      ctx.fillStyle = ENDESGA32.soulRed;
      ctx.fillRect(px + 2, py + 8 + bob, 12, 8);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 6, py + 10 + bob, 4, 4);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 7, py + 11 + bob, 1, 1);
      ctx.fillRect(px + 9, py + 11 + bob, 1, 1);
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 1, py + bob, 14, 9);
      ctx.fillStyle = ENDESGA32.skin;
      ctx.fillRect(px + 5, py + 3 + bob, 6, 4);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 5, py + 4 + bob, 2, 2);
      ctx.fillRect(px + 9, py + 4 + bob, 2, 2);
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 4, py + 6 + bob, 8, 3);
      break;
    }
    case 'molly': {
      const wag = Math.round(Math.sin(timeMs / 190) * 2);
      const blink = Math.floor(timeMs / 250) % 14 === 0;
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 3, py + 7, 10, 7);
      ctx.fillRect(px + 4, py + 3, 8, 6);
      ctx.fillRect(px + 4, py + 1, 2, 2);
      ctx.fillRect(px + 10, py + 1, 2, 2);
      ctx.fillRect(px + 13, py + 6 + wag, 2, 4);
      if (!blink) {
        ctx.fillStyle = ENDESGA32.gold;
        ctx.fillRect(px + 5, py + 5, 2, 2);
        ctx.fillRect(px + 9, py + 5, 2, 2);
      }
      ctx.fillStyle = ENDESGA32.soulRed;
      ctx.fillRect(px + 5, py + 8, 6, 1);
      break;
    }
    case 'rowlet': {
      ctx.fillStyle = ENDESGA32.sandLight;
      ctx.fillRect(px + 3, py + 5 + bob, 10, 10);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(px + 5, py + 6 + bob, 6, 5);
      ctx.fillStyle = ENDESGA32.bg;
      ctx.fillRect(px + 5, py + 7 + bob, 2, 2);
      ctx.fillRect(px + 9, py + 7 + bob, 2, 2);
      ctx.fillStyle = ENDESGA32.healGreen;
      ctx.fillRect(px + 5, py + 11 + bob, 6, 2); // leaf bow-tie
      break;
    }
    case 'gift': {
      const [boxCol, ribCol] = GIFT_COLORS[(opts.giftIndex || 0) % GIFT_COLORS.length];
      ctx.fillStyle = 'rgba(24,20,37,0.45)';
      ctx.fillRect(px + 2, py + 14, 12, 2);
      ctx.fillStyle = opts.opened ? ENDESGA32.slate : boxCol;
      ctx.fillRect(px + 2, py + 4, 12, 10);
      ctx.fillStyle = opts.opened ? ENDESGA32.cyanGlow : ribCol;
      ctx.fillRect(px + 7, py + 4, 2, 10);
      ctx.fillRect(px + 2, py + 8, 12, 2);
      if (!opts.opened) {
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
      ctx.fillStyle = 'rgba(254, 231, 97, 0.25)';
      ctx.fillRect(px + 10, py + 9 + bob, 7, 7);
      ctx.fillStyle = ENDESGA32.amber;
      ctx.fillRect(px + 12, py + 11 + bob, 3, 4);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 13, py + 12 + bob, 1, 2);
      break;
    }
    case 'lapush': {
      // Campfire + Jacob/Bella
      const flame = Math.round(Math.sin(timeMs / 100) * 1);
      ctx.fillStyle = ENDESGA32.woodDark;
      ctx.fillRect(px + 2, py + 14, 12, 4);
      ctx.fillStyle = ENDESGA32.alertOrange;
      ctx.fillRect(px + 5, py + 9 + flame, 6, 6);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 7, py + 10 + flame, 2, 4);
      ctx.fillStyle = ENDESGA32.bark;
      ctx.fillRect(px + 14, py + 4, 6, 12);
      ctx.fillStyle = ENDESGA32.skin;
      ctx.fillRect(px + 15, py + 4, 4, 4);
      break;
    }
    case 'bandas': {
      // Wooden stage + Emily's Jaguar + Jenny's bass + Gramophone
      ctx.fillStyle = ENDESGA32.woodDark;
      ctx.fillRect(px - 6, py + 14, 28, 6);
      ctx.fillStyle = ENDESGA32.seaBright;
      ctx.fillRect(px - 2, py + 6 + bob, 8, 10);
      ctx.fillStyle = ENDESGA32.velvet;
      ctx.fillRect(px + 8, py + 6 - bob, 8, 10);
      ctx.fillStyle = ENDESGA32.gold;
      ctx.fillRect(px + 18, py + 9, 4, 6); // brass gramophone horn
      break;
    }
    case 'romeu_julieta': {
      // Wrought-iron balcony + Romeo & Juliet
      ctx.fillStyle = ENDESGA32.mistDark;
      ctx.fillRect(px - 6, py + 12, 28, 4);
      ctx.fillStyle = ENDESGA32.crimsonDark;
      ctx.fillRect(px - 2, py + 2 + bob, 8, 10);
      ctx.fillStyle = ENDESGA32.plum;
      ctx.fillRect(px + 10, py + 2 - bob, 8, 10);
      ctx.fillStyle = ENDESGA32.skin;
      ctx.fillRect(px, py + bob, 4, 4);
      ctx.fillRect(px + 12, py - bob, 4, 4);
      break;
    }
    default: {
      // Props (signpost, klein bottle, gecko with clapperboard, cake)
      if (kind.includes('cake') || kind.includes('bolo')) {
        ctx.fillStyle = ENDESGA32.sandLight;
        ctx.fillRect(px + 2, py + 6, 12, 9);
        ctx.fillStyle = ENDESGA32.blossom;
        ctx.fillRect(px + 2, py + 6, 12, 3);
        ctx.fillStyle = ENDESGA32.gold;
        ctx.fillRect(px + 4, py + 3 + bob, 2, 3);
        ctx.fillRect(px + 10, py + 3 + bob, 2, 3);
      } else {
        ctx.fillStyle = ENDESGA32.amber;
        ctx.fillRect(px + 3, py + 5, 10, 10);
        ctx.fillStyle = ENDESGA32.cyanGlow;
        ctx.fillRect(px + 6, py + 7, 4, 5);
      }
      break;
    }
  }

  if (opts.near) {
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(px + 5, py - 11 + bob, 7, 8);
    ctx.fillStyle = ENDESGA32.gold;
    ctx.fillRect(px + 8, py - 10 + bob, 1, 4);
    ctx.fillRect(px + 8, py - 5 + bob, 1, 1);
  }
}
