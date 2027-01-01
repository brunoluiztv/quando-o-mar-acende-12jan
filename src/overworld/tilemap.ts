import zona1 from '../../content/maps/zona1_praia.json';
import zona2 from '../../content/maps/zona2_penhasco_gahoole.json';
import zona3 from '../../content/maps/zona3_lapush.json';
import zona4 from '../../content/maps/zona4_cidade_baixa_palco.json';
import zonaLotr from '../../content/maps/zona_lotr_terra_media.json';
import zona5 from '../../content/maps/zona5_verona.json';
import zona6 from '../../content/maps/zona6_pier.json';
import tilesetMetaRaw from '../generated/tileset_meta.json';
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

interface AtlasRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface TileMetaEntry {
  variants: AtlasRect[];
  anim?: AtlasRect[];
  animBio?: AtlasRect[];
}

interface TilesetMeta {
  propsScale?: number;
  tiles: Record<string, TileMetaEntry>;
  autotiles: Record<string, AtlasRect[]>;
  props: Record<string, AtlasRect>;
}

const tilesetMeta = tilesetMetaRaw as TilesetMeta;

const tilesetFloorImg = new Image();
tilesetFloorImg.src = 'assets/sprites/tileset_floor.webp';

const tilesetPropsImg = new Image();
tilesetPropsImg.src = 'assets/sprites/tileset_props.webp';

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
  zona_lotr: parseTiled(zonaLotr),
  zona5: parseTiled(zona5),
  zona6: parseTiled(zona6),
};

const SOLID_TILES = new Set([4, 5, 11, 16, 17, 18]);
const CLIFF_OR_TREE_TILES = new Set([5, 11, 16, 17]);

const zoneReservedCache = new Map<string, Set<number>>();
function getReservedTiles(zone: ZoneMap): Set<number> {
  let set = zoneReservedCache.get(zone.id);
  if (set) return set;
  set = new Set<number>();
  for (const obj of zone.objects) {
    const oc = Math.floor(obj.x / 16);
    const or = Math.floor(obj.y / 16);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const rr = or + dr;
        const cc = oc + dc;
        if (rr >= 0 && cc >= 0 && cc < zone.width && rr < zone.height) {
          set.add(rr * zone.width + cc);
        }
      }
    }
  }
  zoneReservedCache.set(zone.id, set);
  return set;
}

export function isPositionBlocked(zone: ZoneMap, px: number, py: number): boolean {
  // 16x16 foot anchor matching sprites.ts (drawY = py - (drawH - 16))
  const left = px + 2;
  const right = px + 14;
  const top = py + 8;
  const bottom = py + 15;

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

function tileAt(zone: ZoneMap, row: number, col: number): number {
  const r = Math.max(0, Math.min(zone.height - 1, row));
  const c = Math.max(0, Math.min(zone.width - 1, col));
  return zone.ground[r * zone.width + c] || 1;
}

function vertexHas(zone: ZoneMap, vr: number, vc: number, matchFn: (neighborTile: number) => boolean): boolean {
  return (
    (vr > 0 && vc > 0 && matchFn(tileAt(zone, vr - 1, vc - 1))) ||
    (vr > 0 && vc < zone.width && matchFn(tileAt(zone, vr - 1, vc))) ||
    (vr < zone.height && vc > 0 && matchFn(tileAt(zone, vr, vc - 1))) ||
    (vr < zone.height && vc < zone.width && matchFn(tileAt(zone, vr, vc)))
  );
}

function wangCornerMask(zone: ZoneMap, row: number, col: number, matchFn: (neighborTile: number) => boolean): number {
  if (matchFn(tileAt(zone, row, col))) return 0;
  const nw = vertexHas(zone, row, col, matchFn) ? 8 : 0;
  const ne = vertexHas(zone, row, col + 1, matchFn) ? 4 : 0;
  const sw = vertexHas(zone, row + 1, col, matchFn) ? 2 : 0;
  const se = vertexHas(zone, row + 1, col + 1, matchFn) ? 1 : 0;
  return nw | ne | sw | se;
}

function drawAutotileOverlay(
  ctx: CanvasRenderingContext2D,
  group: string,
  mask: number,
  x: number,
  y: number,
): void {
  if (mask === 0) return;
  const rect = tilesetMeta.autotiles[group]?.[mask];
  if (!rect) return;
  ctx.drawImage(tilesetFloorImg, rect.x, rect.y, rect.w, rect.h, x, y, 16, 16);
}

function pickDecorativeProp(
  zone: ZoneMap,
  tile: number,
  row: number,
  col: number,
  reserved: Set<number>,
): string | null {
  if (SOLID_TILES.has(tile) || reserved.has(row * zone.width + col)) return null;
  const h = ((row * 17 + col * 31) ^ (row * 3 + col * 7)) >>> 0;

  if (zone.id === 'zona1') {
    if (tile === 1) {
      if (row === 3 && col % 5 === 1) return 'coastal_palm_tuft';
      if (h % 9 === 0) return 'ipomoea_a';
      if (h % 13 === 0) return 'ipomoea_b';
    } else if (tile === 2) {
      if (h % 19 === 0) return 'shell_a';
      if (h % 23 === 0) return 'shell_b';
    }
  } else if (zone.id === 'zona2') {
    if (tile === 1 && h % 8 === 0) return h % 2 === 0 ? 'wildflower_a' : 'wildflower_b';
  } else if (zone.id === 'zona3') {
    if (tile === 6 && tileAt(zone, row + 1, col) === 7 && col % 5 === 2) return 'driftwood';
    if (tile === 6 && h % 17 === 0) return 'wildflower_b';
  } else if (zone.id === 'zona4') {
    if (tile === 8 && row === 4 && (col === 9 || col === 23)) return 'lantern_post_a';
    if (tile === 13 && row === 16 && (col === 9 || col === 24)) return 'stage_cable';
  } else if (zone.id === 'zona_lotr') {
    if (tile === 14) {
      if ((row === 25 || row === 29) && col >= 7 && col <= 11 && col % 2 === 1) return 'hobbit_fence';
      if (row === 20 && (col === 12 || col === 21)) return 'stone_rune';
      if (row === 8 && (col === 6 || col === 27)) return 'mallorn_sapling';
      if (h % 11 === 0) return 'wildflower_a';
      if (h % 15 === 0) return 'meadow_clover';
    } else if (tile === 15 && h % 29 === 0) {
      return 'rune_pebble';
    }
  } else if (zone.id === 'zona5') {
    if (tile === 9 && (row === 7 || row === 26) && (col === 5 || col === 24)) return 'verona_urn';
    if (tile === 9 && h % 17 === 0) return 'velvet_petal';
  } else if (zone.id === 'zona6') {
    if (tile === 10) {
      const touchesSea =
        tileAt(zone, row - 1, col) === 4 ||
        tileAt(zone, row + 1, col) === 4 ||
        tileAt(zone, row, col - 1) === 4 ||
        tileAt(zone, row, col + 1) === 4;
      if (touchesSea) {
        if ((row + col) % 7 === 0) return 'lantern_post_b';
        if ((row + col) % 5 === 2) return 'pier_bollard';
      }
    }
  }
  return null;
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

  const floorReady = tilesetFloorImg.complete && tilesetFloorImg.naturalWidth > 0;
  const propsReady = tilesetPropsImg.complete && tilesetPropsImg.naturalWidth > 0;
  const reserved = getReservedTiles(zone);

  if (!floorReady) {
    ctx.fillStyle = ENDESGA32.bg;
    ctx.fillRect(0, 0, 270, 480);
    return;
  }

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const tile = zone.ground[row * zone.width + col] || 1;
      const x = Math.round(col * 16 - camX);
      const y = Math.round(row * 16 - camY);
      const variant = (row * 7 + col * 13) & 3;

      const meta = tilesetMeta.tiles[String(tile)] || tilesetMeta.tiles['1'];
      let rect: AtlasRect;
      if (bioluminescent && meta.animBio) {
        rect = meta.animBio[(animFrame + ((row + col) & 1)) % meta.animBio.length];
      } else if (meta.anim && (tile === 3 || tile === 4 || tile === 18)) {
        rect = meta.anim[(animFrame + ((col + row) & 1)) % meta.anim.length];
      } else {
        rect = meta.variants[variant % meta.variants.length];
      }

      ctx.drawImage(tilesetFloorImg, rect.x, rect.y, rect.w, rect.h, x, y, 16, 16);

      // 4-corner Wang autotiling transitions (NW=8, NE=4, SW=2, SE=1)
      if (tile === 2 || tile === 3 || tile === 6 || tile === 7) {
        const seaMask = wangCornerMask(zone, row, col, (n) => n === 4);
        drawAutotileOverlay(ctx, bioluminescent ? 'edge_shore_bio' : 'edge_shore_foam', seaMask, x, y);
      }
      if (tile === 2 || tile === 3 || tile === 12) {
        const grassMask = wangCornerMask(zone, row, col, (n) => n === 1);
        drawAutotileOverlay(ctx, 'edge_grass_to_sand', grassMask, x, y);
      }
      if (tile === 15) {
        const meadowMask = wangCornerMask(zone, row, col, (n) => n === 14);
        drawAutotileOverlay(ctx, 'edge_meadow_to_stone', meadowMask, x, y);
      }
      if (tile === 10) {
        const pierMask = wangCornerMask(zone, row, col, (n) => n === 4);
        drawAutotileOverlay(ctx, 'edge_pier_timber', pierMask, x, y);
      }
      if (tile === 1 || tile === 2 || tile === 14) {
        const pathMask = wangCornerMask(zone, row, col, (n) => n === 12);
        drawAutotileOverlay(ctx, 'edge_path_border', pathMask, x, y);
      }
      if (tile === 14 || tile === 15) {
        const brookMask = wangCornerMask(zone, row, col, (n) => n === 18);
        drawAutotileOverlay(ctx, 'edge_brook_bank', brookMask, x, y);
      }
      if (!SOLID_TILES.has(tile)) {
        const cliffMask = wangCornerMask(zone, row, col, (n) => CLIFF_OR_TREE_TILES.has(n));
        drawAutotileOverlay(ctx, 'edge_cliff_shadow', cliffMask, x, y);
      }

      // Visible Linha do Tratado carved along sand col 14 in La Push (walkable / solid: false)
      if (zone.id === 'zona3' && col === 14 && !SOLID_TILES.has(tile)) {
        // Sunken driftwood boundary groove
        ctx.fillStyle = ENDESGA32.bark;
        ctx.fillRect(x + 6, y, 4, 16);
        ctx.fillStyle = ENDESGA32.woodDark;
        ctx.fillRect(x + 7, y, 2, 16);
        ctx.fillStyle = ENDESGA32.sandShadow;
        ctx.fillRect(x + 7, y + ((row * 5) % 11), 1, 3);
        // Carved wooden stake every row, alternating offset
        const sy = y + (row % 2 === 0 ? 2 : 9);
        ctx.fillStyle = ENDESGA32.bark;
        ctx.fillRect(x + 5, sy, 6, 7);
        ctx.fillStyle = ENDESGA32.woodDark;
        ctx.fillRect(x + 6, sy + 1, 4, 5);
        ctx.fillStyle = ENDESGA32.sandWarm;
        ctx.fillRect(x + 6, sy + 1, 4, 1);
        ctx.fillStyle = ENDESGA32.sandShadow;
        ctx.fillRect(x + 6, sy + 2, 1, 4);
        if (row % 2 === 0) {
          ctx.fillStyle = ENDESGA32.cyanGlow;
          ctx.fillRect(x + 8, sy + 4, 1, 1);
          ctx.fillStyle = ENDESGA32.mistLight;
          ctx.fillRect(x + 9, sy + 5, 1, 1);
        }
      }

      if (propsReady) {
        const propName = pickDecorativeProp(zone, tile, row, col, reserved);
        if (propName) {
          const pRect = tilesetMeta.props[propName];
          if (pRect) {
            const propsScale = tilesetMeta.propsScale || 1;
            const drawW = pRect.w / propsScale;
            const drawH = pRect.h / propsScale;
            const dy = drawH > 16 ? y - (drawH - 16) : y;
            ctx.drawImage(tilesetPropsImg, pRect.x, pRect.y, pRect.w, pRect.h, x, dy, drawW, drawH);
          }
        }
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
  if (zone.ambient === 'fireflies_lothlorien') {
    // Warm Mallorn golden leaves & silver-cyan Lothlorien fireflies
    for (let i = 0; i < 14; i++) {
      const phase = timeMs / 750 + i * 1.7;
      const fx = Math.round(((i * 37 + Math.sin(phase) * 14 + timeMs * 0.012) % 264 + 264) % 264);
      const fy = Math.round(((i * 53 + Math.cos(phase * 0.8) * 10) % 440 + 440) % 440);
      const blink = Math.sin(timeMs / 290 + i * 2.1);
      if (blink > -0.3) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(44, 232, 245, 0.72)' : i % 2 === 0 ? 'rgba(254, 231, 97, 0.82)' : 'rgba(99, 199, 77, 0.75)';
        ctx.fillRect(fx, fy, 2, 2);
      }
    }
  }
  if (zone.ambient === 'lanterns' || zone.ambient === 'starlight' || zone.ambient === 'vitral') {
    // Catenary-draped string cable
    ctx.fillStyle = ENDESGA32.mistDark;
    for (let x = 0; x < 270; x++) {
      ctx.fillRect(x, 15 + Math.round(Math.sin(x * 0.11) * 1.5), 1, 1);
    }
    for (let lx = 14; lx < 264; lx += 30) {
      const pulse = Math.sin(timeMs / 320 + lx) > 0;
      const cy = 15 + Math.round(Math.sin(lx * 0.11) * 1.5);
      ctx.fillStyle = 'rgba(254, 174, 52, 0.10)';
      ctx.fillRect(lx - 5, cy + 1, 11, 11);
      ctx.fillStyle = 'rgba(254, 174, 52, 0.18)';
      ctx.fillRect(lx - 3, cy + 3, 7, 7);
      ctx.fillStyle = ENDESGA32.panel;
      ctx.fillRect(lx - 1, cy + 1, 3, 2);
      ctx.fillStyle = ENDESGA32.amber;
      ctx.fillRect(lx - 1, cy + 3, 3, 4);
      ctx.fillStyle = pulse ? ENDESGA32.gold : ENDESGA32.amber;
      ctx.fillRect(lx, cy + 4, 1, 2);
      ctx.fillStyle = ENDESGA32.white;
      ctx.fillRect(lx - 1, cy + 3, 1, 1);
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
