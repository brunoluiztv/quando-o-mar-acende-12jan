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
  const waveShift = Math.floor(Math.sin(timeMs / 420) * 2);
  for (let row = 0; row < zone.height; row++) {
    for (let col = 0; col < zone.width; col++) {
      const tile = zone.ground[row * zone.width + col] || 1;
      const x = col * 16;
      const y = row * 16 - camY;
      if (y < -16 || y > 426) continue;

      switch (tile) {
        case 1: // Restinga / grass
          ctx.fillStyle = ENDESGA32.leafGreen;
          ctx.fillRect(x, y, 16, 16);
          if ((row + col) % 3 === 0) {
            ctx.fillStyle = ENDESGA32.pineMid;
            ctx.fillRect(x + 3, y + 5, 3, 2);
          }
          break;
        case 2: // Sunny sand
          ctx.fillStyle = ENDESGA32.sandLight;
          ctx.fillRect(x, y, 16, 16);
          if ((row * 3 + col) % 5 === 0) {
            ctx.fillStyle = ENDESGA32.sandWarm;
            ctx.fillRect(x + 6, y + 8, 2, 2);
          }
          break;
        case 3: // Wet sand
          ctx.fillStyle = ENDESGA32.sandWarm;
          ctx.fillRect(x, y, 16, 16);
          if (bioluminescent && (row + col) % 2 === 0) {
            ctx.fillStyle = ENDESGA32.cyanGlow;
            ctx.fillRect(x + 4, y + 12, 5, 2);
          }
          break;
        case 4: // Ocean water
          ctx.fillStyle = ENDESGA32.seaDeep;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = bioluminescent ? ENDESGA32.cyanGlow : ENDESGA32.seaBright;
          ctx.fillRect(x + ((col * 3 + waveShift) & 7), y + 6, 6, 2);
          break;
        case 5: // Misty pines
          ctx.fillStyle = ENDESGA32.pineDark;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.pineMid;
          ctx.fillRect(x + 4, y + 2, 8, 10);
          break;
        case 6: // La Push damp sand
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.mistDark;
          ctx.fillRect(x + 5, y + 7, 3, 2);
          break;
        case 7: // Dark shore before quorum
          ctx.fillStyle = ENDESGA32.panel;
          ctx.fillRect(x, y, 16, 16);
          if (bioluminescent) {
            ctx.fillStyle = ENDESGA32.cyanGlow;
            ctx.fillRect(x + 2, y + 10, 6, 2);
          }
          break;
        case 8: // Medieval stone / Belle Epoque patio
          ctx.fillStyle = ENDESGA32.panel;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x + 1, y + 1, 14, 14);
          break;
        case 9: // Belle Epoque velvet/stone floor
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.velvet;
          ctx.fillRect(x + 2, y + 2, 12, 12);
          break;
        case 10: // Wooden Pier
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.bark;
          ctx.fillRect(x, y + 15, 16, 1);
          ctx.fillStyle = ENDESGA32.sandShadow;
          ctx.fillRect(x + 1, y + 2, 14, 11);
          break;
      }
    }
  }
}
