import zona1 from '../../content/maps/zona1_praia.json';
import zona2 from '../../content/maps/zona2_penhasco_gahoole.json';
import zona3 from '../../content/maps/zona3_lapush.json';
import zona4 from '../../content/maps/zona4_cidade_baixa_palco.json';
import zona5 from '../../content/maps/zona5_verona.json';
import zona6 from '../../content/maps/zona6_pier.json';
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
  zona5: parseTiled(zona5),
  zona6: parseTiled(zona6),
};

const SOLID_TILES = new Set([4, 5, 11]);

export function isPositionBlocked(zone: ZoneMap, px: number, py: number): boolean {
  // Player foot hitbox (12x8 centered near bottom of 32x48 sprite)
  const left = px + 10;
  const right = px + 22;
  const top = py + 34;
  const bottom = py + 43;

  if (left < 2 || top < 2 || right > zone.width * 16 - 2 || bottom > zone.height * 16 - 2) {
    return true;
  }

  const corners = [
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
  ];
  for (const [cx, cy] of corners) {
    const col = Math.floor(cx / 16);
    const row = Math.floor(cy / 16);
    const tile = zone.ground[row * zone.width + col] || 1;
    if (SOLID_TILES.has(tile)) return true;
  }
  return false;
}

export function resolveMovement(
  zone: ZoneMap,
  x: number,
  y: number,
  dx: number,
  dy: number,
): { x: number; y: number } {
  let nx = x;
  let ny = y;
  if (dx !== 0 && !isPositionBlocked(zone, x + dx, y)) {
    nx = x + dx;
  }
  if (dy !== 0 && !isPositionBlocked(zone, nx, y + dy)) {
    ny = y + dy;
  }
  return { x: nx, y: ny };
}

export function renderTilemap(
  ctx: CanvasRenderingContext2D,
  zone: ZoneMap,
  camX: number,
  camY: number,
  timeMs: number,
  bioluminescent: boolean,
): void {
  const animFrame = Math.floor(timeMs / 340) % 4;
  const startCol = Math.max(0, Math.floor(camX / 16));
  const endCol = Math.min(zone.width - 1, Math.ceil((camX + 270) / 16));
  const startRow = Math.max(0, Math.floor(camY / 16));
  const endRow = Math.min(zone.height - 1, Math.ceil((camY + 480) / 16));

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const tile = zone.ground[row * zone.width + col] || 1;
      const x = Math.round(col * 16 - camX);
      const y = Math.round(row * 16 - camY);

      switch (tile) {
        case 1: // Coastal grass / restinga with multi-tone tufts & flowers
          ctx.fillStyle = ENDESGA32.leafGreen;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.pineMid;
          if ((row + col) % 2 === 0) ctx.fillRect(x + 2, y + 3, 4, 2);
          ctx.fillStyle = ENDESGA32.healGreen;
          if ((row * 3 + col) % 3 === 0) ctx.fillRect(x + 9, y + 10, 3, 2);
          if ((row + col * 2) % 7 === 0) {
            ctx.fillStyle = ENDESGA32.gold;
            ctx.fillRect(x + 5, y + 6, 2, 2);
            ctx.fillStyle = ENDESGA32.white;
            ctx.fillRect(x + 6, y + 5, 1, 1);
          }
          break;
        case 2: // Sunny beach sand with textured ripples & tiny shells
          ctx.fillStyle = ENDESGA32.sandLight;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.sandWarm;
          if ((row + col) % 2 === 0) ctx.fillRect(x + 2, y + 5, 5, 1);
          if ((row * 3 + col) % 4 === 0) ctx.fillRect(x + 9, y + 12, 4, 1);
          if ((row * 5 + col * 3) % 19 === 0) {
            ctx.fillStyle = ENDESGA32.blossom;
            ctx.fillRect(x + 6, y + 8, 2, 2);
          }
          break;
        case 3: // Wet shoreline with animated foam
          ctx.fillStyle = ENDESGA32.sandWarm;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = bioluminescent ? ENDESGA32.cyanGlow : ENDESGA32.white;
          ctx.fillRect(x + ((col * 4 + animFrame * 2) % 10), y + 11, 6, 2);
          break;
        case 4: // Deep animated ocean with optional bioluminescence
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
          if ((row + col) % 3 === 0) ctx.fillRect(x + 3, y + 5, 5, 2);
          ctx.fillStyle = ENDESGA32.panel;
          if ((row * 2 + col) % 4 === 0) ctx.fillRect(x + 9, y + 11, 4, 2);
          break;
        case 7: // Dark shore before/after Aliivibrio fischeri activation
          ctx.fillStyle = ENDESGA32.panel;
          ctx.fillRect(x, y, 16, 16);
          if (bioluminescent) {
            ctx.fillStyle = ENDESGA32.cyanGlow;
            ctx.fillRect(x + ((col * 3 + animFrame) % 11), y + 8, 5, 2);
            ctx.fillStyle = ENDESGA32.seaBright;
            ctx.fillRect(x + 2, y + 3, 4, 1);
          }
          break;
        case 8: // Cobblestone patio / Cidade Baixa street
          ctx.fillStyle = ENDESGA32.panel;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x + 1, y + 1, 7, 6);
          ctx.fillRect(x + 9, y + 1, 6, 6);
          ctx.fillRect(x + 1, y + 9, 6, 6);
          ctx.fillRect(x + 8, y + 9, 7, 6);
          break;
        case 9: // Belle Epoque velvet & gilded stone floor
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.velvet;
          ctx.fillRect(x + 1, y + 1, 14, 14);
          ctx.fillStyle = ENDESGA32.amber;
          if (col % 3 === 0 && row % 3 === 0) ctx.fillRect(x + 7, y + 7, 2, 2);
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
        case 11: // Cliff rock / stone wall
          ctx.fillStyle = ENDESGA32.bg;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.slate;
          ctx.fillRect(x + 1, y + 1, 14, 13);
          ctx.fillStyle = ENDESGA32.mistDark;
          ctx.fillRect(x + 2, y + 2, 12, 4);
          break;
        case 12: // Cliff trail dirt path
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.sandShadow;
          ctx.fillRect(x + 2, y + 2, 12, 12);
          if ((row + col) % 3 === 0) {
            ctx.fillStyle = ENDESGA32.sandWarm;
            ctx.fillRect(x + 5, y + 6, 4, 2);
          }
          break;
        case 13: // Stage wood floor
          ctx.fillStyle = ENDESGA32.bark;
          ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = ENDESGA32.woodDark;
          ctx.fillRect(x, y + 7, 16, 1);
          ctx.fillRect(x, y + 15, 16, 1);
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
    const drift = (timeMs / 45) % 270;
    ctx.fillStyle = 'rgba(192, 203, 220, 0.13)';
    ctx.fillRect(Math.floor(drift) - 270, 70, 270, 26);
    ctx.fillRect(Math.floor(drift), 70, 270, 26);
    ctx.fillRect(270 - Math.floor(drift), 210, 270, 22);
  }
  if (zone.ambient === 'wind') {
    for (let i = 0; i < 6; i++) {
      const wx = ((timeMs * 0.16 + i * 52) % 310) - 40;
      const wy = 40 + i * 64;
      ctx.fillStyle = 'rgba(192, 203, 220, 0.22)';
      ctx.fillRect(Math.floor(wx), wy, 28, 1);
    }
  }
  if (zone.ambient === 'vitral') {
    // Pink & cyan triangular stained-glass beams (Astra Centauri aesthetic)
    ctx.fillStyle = 'rgba(181, 80, 136, 0.12)';
    ctx.fillRect(20, 0, 95, 180);
    ctx.fillStyle = 'rgba(44, 232, 245, 0.11)';
    ctx.fillRect(155, 0, 95, 180);
  }
  if (zone.ambient === 'lanterns' || zone.ambient === 'starlight' || zone.ambient === 'vitral') {
    ctx.fillStyle = ENDESGA32.mistDark;
    ctx.fillRect(0, 16, 270, 1);
    for (let lx = 14; lx < 264; lx += 30) {
      const pulse = Math.sin(timeMs / 320 + lx) > 0;
      ctx.fillStyle = 'rgba(254, 174, 52, 0.18)';
      ctx.fillRect(lx - 4, 15, 9, 9);
      ctx.fillStyle = pulse ? ENDESGA32.gold : ENDESGA32.amber;
      ctx.fillRect(lx - 1, 17, 3, 4);
    }
  }
  if (bioluminescent) {
    for (let i = 0; i < 10; i++) {
      const sx = (i * 31 + Math.floor(timeMs / 90)) % 266;
      const sy = 280 + ((i * 23) % 160);
      ctx.fillStyle = i % 2 === 0 ? ENDESGA32.cyanGlow : ENDESGA32.white;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
}
