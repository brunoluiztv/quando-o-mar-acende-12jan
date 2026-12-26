import zona1 from '../../content/maps/zona1_praia.json';
import zona2 from '../../content/maps/zona2_lapush.json';
import zona3 from '../../content/maps/zona3_sacada.json';
import zona4 from '../../content/maps/zona4_pier.json';
import { ENDESGA32 } from '../engine/palette';

export interface MapObject {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  props: Record<string, string>;
}

export interface ZoneMap {
  id: string;
  title: string;
  bgm: string;
  ambient: string;
  width: number;
  height: number;
  ground: number[];
  objects: MapObject[];
}

const floorImg = new Image();
floorImg.src = 'assets/sprites/tileset_floor.webp';
const animImg = new Image();
animImg.src = 'assets/sprites/tileset_animated.webp';
const grassImg = new Image();
grassImg.src = 'assets/sprites/prop_grass.webp';

function parseTiled(raw: typeof zona1): ZoneMap {
  const props: Record<string, string> = {};
  for (const p of raw.properties || []) {
    props[p.name] = String(p.value);
  }
  const groundLayer = raw.layers.find((l) => l.name === 'ground');
  const objLayer = raw.layers.find((l) => l.name === 'objects');
  const objects: MapObject[] = (objLayer?.objects || []).map((o) => {
    const op: Record<string, string> = {};
    for (const p of (o as { properties?: Array<{ name: string; value: unknown }> }).properties || []) {
      op[p.name] = String(p.value);
    }
    return {
      id: o.id,
      name: o.name,
      type: o.type,
      x: o.x,
      y: o.y,
      width: o.width,
      height: o.height,
      props: op,
    };
  });
  return {
    id: props.zoneId || 'zona1',
    title: props.title || '',
    bgm: props.bgm || 'praia_12jan',
    ambient: props.ambient || 'sunny',
    width: raw.width,
    height: raw.height,
    ground: (groundLayer?.data as number[]) || [],
    objects,
  };
}

export const ZONES: Record<string, ZoneMap> = {
  zona1: parseTiled(zona1),
  zona2: parseTiled(zona2),
  zona3: parseTiled(zona3),
  zona4: parseTiled(zona4),
};

export function renderTilemap(
  ctx: CanvasRenderingContext2D,
  zone: ZoneMap,
  camY: number,
  timeMs: number,
  bioluminescent: boolean,
): void {
  const animFrame = Math.floor(timeMs / 360) % 4;
  const hasCC0 = floorImg.complete && floorImg.naturalWidth > 0;

  for (let row = 0; row < zone.height; row++) {
    for (let col = 0; col < zone.width; col++) {
      const tile = zone.ground[row * zone.width + col] || 1;
      const x = col * 16;
      const y = row * 16 - camY;
      if (y < -16 || y > 426) continue;

      switch (tile) {
        case 1: // Restinga / coastal grass (CC0 NinjaAdventure grass + flowers)
          if (hasCC0) {
            ctx.drawImage(floorImg, 0, 0, 16, 16, x, y, 16, 16);
          } else {
            ctx.fillStyle = ENDESGA32.leafGreen;
            ctx.fillRect(x, y, 16, 16);
          }
          if (grassImg.complete && (row * 7 + col * 3) % 5 === 0) {
            ctx.drawImage(grassImg, 0, 0, 16, 16, x, y, 16, 16);
          }
          if ((row + col * 2) % 7 === 0) {
            ctx.fillStyle = ENDESGA32.gold;
            ctx.fillRect(x + 10, y + 4, 2, 2);
            ctx.fillStyle = ENDESGA32.white;
            ctx.fillRect(x + 11, y + 3, 1, 1);
          }
          break;
        case 2: // Sunny beach sand with textured ripples
          ctx.fillStyle = ENDESGA32.sandLight;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.sandWarm;
          if ((row + col) % 2 === 0) ctx.fillRect(x + 2, y + 6, 4, 1);
          if ((row * 3 + col) % 4 === 0) ctx.fillRect(x + 9, y + 12, 3, 1);
          break;
        case 3: // Wet shoreline with animated foam
          ctx.fillStyle = ENDESGA32.sandWarm;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = bioluminescent ? ENDESGA32.cyanGlow : ENDESGA32.white;
          ctx.fillRect(x + ((col * 4 + animFrame * 2) % 10), y + 12, 6, 2);
          break;
        case 4: // Clean animated Endesga 32 ocean water + wave crests + bioluminescence
          ctx.fillStyle = ENDESGA32.seaDeep;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.seaBright;
          ctx.fillRect(x + ((col * 4 + animFrame * 2) % 10), y + 4, 6, 2);
          ctx.fillRect(x + ((col * 7 + animFrame * 3) % 9), y + 11, 5, 2);
          if (bioluminescent) {
            ctx.fillStyle = (row + col + animFrame) % 2 === 0 ? ENDESGA32.cyanGlow : ENDESGA32.white;
            ctx.fillRect(x + ((col * 5 + animFrame * 3) % 11), y + 7, 4, 2);
          }
          break;
        case 5: // La Push tall misty pines
          ctx.fillStyle = ENDESGA32.pineDark;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(x + 7, y + 11, 2, 5);
          ctx.fillStyle = ENDESGA32.pineMid;
          ctx.fillRect(x + 3, y + 6, 10, 6);
          ctx.fillRect(x + 5, y + 2, 6, 5);
          ctx.fillStyle = ENDESGA32.leafGreen;
          ctx.fillRect(x + 6, y + 1, 4, 2);
          break;
        case 6: // La Push wet slate beach
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.mistDark;
          if ((row + col) % 3 === 0) ctx.fillRect(x + 3, y + 5, 4, 2);
          ctx.fillStyle = ENDESGA32.panel;
          if ((row * 2 + col) % 4 === 0) ctx.fillRect(x + 10, y + 11, 3, 2);
          break;
        case 7: // Dark shore before Aliivibrio fischeri activation
          ctx.fillStyle = ENDESGA32.panel;
          ctx.fillRect(x, y, 16, 16);
          if (bioluminescent) {
            ctx.fillStyle = ENDESGA32.cyanGlow;
            ctx.fillRect(x + ((col * 3 + animFrame) % 11), y + 9, 5, 2);
          }
          break;
        case 8: // Medieval cobblestone patio
          ctx.fillStyle = ENDESGA32.panel;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x + 1, y + 1, 7, 6);
          ctx.fillRect(x + 9, y + 1, 6, 6);
          ctx.fillRect(x + 1, y + 9, 6, 6);
          ctx.fillRect(x + 8, y + 9, 7, 6);
          break;
        case 9: // Belle Époque velvet & gilded stone floor
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.velvet;
          ctx.fillRect(x + 1, y + 1, 14, 14);
          ctx.fillStyle = ENDESGA32.amber;
          if (col % 4 === 0 && row % 4 === 0) ctx.fillRect(x + 7, y + 7, 2, 2);
          break;
        case 10: // Wooden Pier planks with brass nails
          ctx.fillStyle = ENDESGA32.bark;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(x + 1, y + 1, 14, 6);
          ctx.fillRect(x + 1, y + 9, 14, 6);
          ctx.fillStyle = ENDESGA32.sandShadow;
          ctx.fillRect(x + 2, y + 2, 12, 3);
          ctx.fillRect(x + 2, y + 10, 12, 3);
          ctx.fillStyle = ENDESGA32.amber;
          ctx.fillRect(x + 2, y + 3, 1, 1);
          ctx.fillRect(x + 13, y + 11, 1, 1);
          break;
      }
    }
  }
}

export function renderAmbientOverlay(
  ctx: CanvasRenderingContext2D,
  zone: ZoneMap,
  timeMs: number,
  bioluminescent: boolean,
): void {
  if (zone.ambient === 'mist') {
    const drift = (timeMs / 45) % 240;
    ctx.fillStyle = 'rgba(192, 203, 220, 0.14)';
    ctx.fillRect(Math.floor(drift) - 240, 60, 240, 24);
    ctx.fillRect(Math.floor(drift), 60, 240, 24);
    ctx.fillRect(240 - Math.floor(drift), 170, 240, 20);
  }
  if (zone.ambient === 'lanterns' || zone.ambient === 'starlight') {
    // Warm overhead fairy light string
    ctx.fillStyle = ENDESGA32.mistDark;
    ctx.fillRect(0, 16, 240, 1);
    for (let lx = 14; lx < 236; lx += 28) {
      const pulse = Math.sin(timeMs / 320 + lx) > 0;
      ctx.fillStyle = 'rgba(254, 174, 52, 0.18)';
      ctx.fillRect(lx - 4, 15, 9, 9);
      ctx.fillStyle = pulse ? ENDESGA32.gold : ENDESGA32.amber;
      ctx.fillRect(lx - 1, 17, 3, 4);
    }
  }
  if (bioluminescent) {
    for (let i = 0; i < 8; i++) {
      const sx = (i * 31 + Math.floor(timeMs / 90)) % 236;
      const sy = 250 + ((i * 19) % 70);
      ctx.fillStyle = i % 2 === 0 ? ENDESGA32.cyanGlow : ENDESGA32.white;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
}
