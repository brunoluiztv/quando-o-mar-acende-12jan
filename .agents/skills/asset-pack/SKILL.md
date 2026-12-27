---
name: asset-pack
description: Curates chapter-directed Nano Banana manifest sheets (16 PNGs) and CC0 pixel-art packs, extracts 4-dir Nathália sprites, autotiled terrain, and 64x64 portraits via resampleNearestCenter, quantizes strictly to Endesga 32 (dither 0), exports lossless WebP, and audits bundle budget under 30 MB (30,720 KB).
---

# Asset Pack Skill

1. Consult the chapter Art Director agents (`.agents/agents/art-cap1-praia.md` .. `art-cap7-pier.md`) and `docs/concept-art/` before generating or editing sheets registered in `assets-raw/nano-banana-manifest.json` (`assets-raw/generated/*.png`).
2. Run `node scripts/build-assets.mjs --strict` to slice cutscenes (`480×320`), individual portraits (`64×64`), keepsakes (`320×200`), card ornaments (`card_crest`, `card_filigree`), bosses (`128×128`), `title_desk_sheet.webp`, true 4-dir Nathália sprites (`scripts/lib/nathalia-sprites.mjs`), and autotiled terrain (`scripts/lib/tileset-builder.mjs`) using `resampleNearestCenter`, exterior BFS flood-fill, `#181425` outline cleanup, and `dither: 0` Endesga-32 quantization.
3. Verify `<= 256` indexed colors, binary sprite alpha (`0`/`255`), and `64×64` portrait dimensions across all **75 `.webp`** assets with `node scripts/optimize-media.mjs --check`.
4. Audit close-ups in browser (`390×844`) and confirm `node scripts/check-budget.mjs` stays below the **30 MB (`30,720 KB`)** hard CI ceiling (ideal target **<= 24 MB / `24,576 KB`**).
