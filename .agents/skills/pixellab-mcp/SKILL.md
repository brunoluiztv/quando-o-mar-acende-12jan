---
name: pixellab-mcp
description: Generates and refines Endesga-32 pixel-art sprites, 4-dir characters, 64x64 portraits, 16x16 top-down Wang tilesets, and map props/layouts via the PixelLab MCP server for Quando o Mar Acende — 12 de Janeiro.
---

# PixelLab MCP Workflow — Imagens & Mapas Pixel

Use the `pixellab` MCP server (`https://api.pixellab.ai/mcp`, configured globally in `~/.gemini/config/mcp_config.json`) to generate pixel art assets and `16×16` top-down maps/tilesets, then quantize and pack them through the project's offline Endesga-32 pipeline.

## 1. Pre-Generation Guardrails (Mandatory)
1. **Lore & Art Direction First:** Before generating any asset, read the chapter Art Director agent (`.agents/agents/art-cap1-praia.md` .. `art-cap7-pier.md`) and `docs/concept-art/`.
2. **Prohibited Terms:** Never include any prohibited term listed in `AGENTS.md` Regra #2 in prompts, asset names, tags, or filenames.
3. **Endesga-32 Palette Parameter:** Pass the 32 hex colors from `assets-raw/palettes/endesga-32.json` in `palette` (`palette_name: "Endesga 32"`) whenever the tool supports it (`create_character`, `create_topdown_tileset` with `mode: "pro"` or `"crisp"`, `create_image_pro_flash`, `create_object_pro_flash`).
4. **Async Job Flow:** Creation tools are non-blocking and return job/asset IDs immediately. Use `wait_for_jobs` or the matching `get_*` tool (`get_character`, `get_topdown_tileset`, `get_image`, `get_map`) instead of sleeping in a shell.
5. **Staging Directory:** Download raw PixelLab PNGs/ZIPs into `assets-raw/pixellab/` (gitignored) before running `scripts/build-assets.mjs` or `scripts/lib/tileset-builder.mjs`.

## 2. Pixel Images (Characters, Portraits & Props)
- **4-Directional Overworld Characters (`characters_atlas.webp`):**
  - Use `create_character` (`view: "low top-down"`, `n_directions: 4` with v3 straight-on south reference or `mode: "pro"`, `palette` = Endesga-32, `outline: "single color outline"`), or `create_character_pro_flash` for quadrupeds/creatures (`template_id`: `cat`, `bear`, `dog`, `horse`, `lion`).
  - Queue walk/idle cycles with `animate_character` (`south`, `west`, `east`, `north`). Target logical overworld frame `40×52` (`12×8` bottom foot hitbox) for 2× HD atlas packing.
- **Individual Speaking Portraits (`public/assets/portraits/*.webp`):**
  - Use `create_image_pro_flash` (`width: 64`, `height: 64`, `no_background: false`, `palette` = Endesga-32) with solid `#181425` background, or `no_background: true` composited onto `#181425`.
  - Never merge multiple characters into one portrait; each speaker gets a dedicated `64×64` pixel-grid portrait upscaled by integer nearest-neighbor (`resampleNearestCenter`) to `256×256`.
- **Map Objects & Props (`tileset_props.webp`):**
  - Use `create_object_pro_flash` (`view: "low top-down"`, `n_directions: 1`, `palette` = Endesga-32) or `create_image_pro_flash` (`no_background: true`) for Y-sorted props (driftwood, lab trays, bonfires, lanterns, stage gear).
- **Cleanup & Palette Lock:**
  - Use `correct_pixelart` (`strength: 0.1`) to remove stray anti-aliased pixels or `reduce_colors` (`dithering: "none"`) with a palette reference when needed, never `lanczos3`.

## 3. Pixel Maps & `16×16` Top-Down Tilesets
- **Perspective & Tile Size:** This project uses an **orthogonal top-down `16×16` tile grid** on a `270×480` logical Canvas 2D (`src/overworld/tilemap.ts`). Do **not** use isometric or sidescroller tilesets for overworld maps.
- **Chained Wang Tilesets (`tileset_floor.webp`):**
  - Use `create_topdown_tileset` with `tile_size: {"width": 16, "height": 16}`, `mode: "pro"` (or `"crisp"`), `view: "low top-down"`, and `palette` = Endesga-32.
  - Chain seamless transitions across terrains using `lower_base_tile_id` / `upper_base_tile_id` from `get_topdown_tileset` (e.g., `ocean water` → `sandy beach` → `restinga grass`).
  - Export sheet + Wang corner metadata (`GET /mcp/tilesets/{id}/image?inline=true` and `/metadata`) and map the 4-bit N/E/S/W autotile regions into `scripts/lib/tileset-builder.mjs` and `src/generated/tileset_meta.json`.
- **Map Prototyping & Export (`content/maps/*.json`):**
  - Use `create_map`, `edit_map` (`path`, `rect`, `polygon`), `place_map_tiles`, `place_map_object`, `edit_map_areas`, and `view_map` to block out and visually inspect zones (`zona1_praia.json` .. `zona6_pier.json`, `zona_lotr_terra_media.json`).
  - Export via `get_map(map_id, export="pixellab")` (`map.json` + PNGs) into `assets-raw/pixellab/` and convert ground/object layers to the Tiled JSON format expected by `parseTiled()` in `src/overworld/tilemap.ts`.

## 3b. Tier 0 (trial) Pitfalls & Project Wiring
- **1 job at a time:** submit one, `wait_for_jobs`, fetch with `get_*`, download, then submit the next.
- `create_topdown_tileset` on trial = `mode: "standard"` only; it **rejects** `palette`, `palette_name`, `max_colors`, `view`. Snap offline with `snapBufferToEndesga32`.
- `create_image_pixflux`: lock colours via `color_image_base64` of `assets-raw/pixellab/endesga32_palette.png`.
- Downloads: sandbox DNS blocks `api.pixellab.ai`; use the `/download` or `/image?inline=true` URLs from a normal (non-sandboxed) Node `fetch`.
- Slice Wang sheets by each tile's `bounding_box` in the metadata JSON (never by `wang_N` name or `original_position`).
- **Where assets plug in:**
  - Floor overrides → `loadSeamlessFloorOverrides()` in `scripts/lib/pixellab-importer.mjs` (tiles 1, 5, 9, 15, 16).
  - Icons/projectiles/badges → `scripts/lib/ui-fx-builder.mjs` → `public/assets/sprites/ui_fx_sprites.webp` + `src/generated/ui_fx_meta.json`; draw at runtime with `drawUiFx()` from `src/engine/uiFxSprites.ts` (returns `false` → keep a fallback).
  - Soren dorsal views → `recolorDorsalGuardianHelmet()` in `scripts/lib/soren-sprites.mjs`.
- **Deploy:** push to `main` triggers `.github/workflows/deploy-pages.yml` (runs `npm run qa`; `assets-raw/` is gitignored, so commit the built `public/assets/` + `src/generated/`).

## 4. Mandatory Offline Pipeline & Verification
After integrating any PixelLab asset into `assets-raw/` or `public/assets/`:
1. Process with `node scripts/build-assets.mjs --strict` (`resampleNearestCenter`, `removeExteriorBgFloodFill`, `#181425` `cleanExteriorOutline`, `dither: 0` Endesga-32 quantization, lossless `.webp`, binary `0`/`255` sprite alpha).
2. Validate all `.webp` assets and bundle budget:
   - `node scripts/optimize-media.mjs --check`
   - `node scripts/check-budget.mjs` (hard CI cap 30 MB / ideal <= 24 MB)
   - `node scripts/test-story-guard.mjs`
