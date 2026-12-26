---
name: asset-pack
description: Quantizes sprites and cutscenes strictly to the Endesga 32 palette, exports lossless WebP, and audits bundle budget under 3.5 MB.
---

# Asset Pack Skill

1. Place raw sprites or generated references under `assets-raw/`.
2. Run `node scripts/build-assets.mjs` to snap to pixel grid, quantize to `assets-raw/palettes/endesga-32.json`, and output lossless `.webp` into `public/assets/`.
3. Verify 0 off-palette pixels with `node scripts/optimize-media.mjs --check`.
4. Check final build size with `node scripts/check-budget.mjs` (< 3.500 KB).
