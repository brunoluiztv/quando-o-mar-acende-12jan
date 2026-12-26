---
name: asset-pack
description: Curates hand-drawn CC0 pixel-art packs (NinjaAdventure), customizes sprites and 64x64 shaded portraits pixel-by-pixel, quantizes strictly to Endesga 32, exports lossless WebP, and audits bundle budget under 3.5 MB.
---

# Asset Pack Skill

1. Clone or stage hand-drawn CC0 1.0 indie packs (e.g., `pixel-boy/NinjaAdventure`) into `assets-raw/tmp/` (never commit raw temp packs).
2. Run `node scripts/build-assets.mjs` to extract tilesets/characters, apply pixel-by-pixel customizations (3–4 tone shading, distinct hair/outfits/species), quantize strictly to `assets-raw/palettes/endesga-32.json`, and export lossless `.webp` atlases/portraits into `public/assets/`.
3. Verify `0` off-palette pixels with `node scripts/optimize-media.mjs --check`.
4. Audit close-ups of every zone, sprite, and individual portrait in `/browser` (`390x844`) and confirm `node scripts/check-budget.mjs` stays below `3,500 KB`.
