---
trigger: always_on
description: Padrão anti-genérico de escrita humana, pesquisa de lore primária por capítulo e pixel art detalhada anti-"AI slop".
---

# Padrão Anti-Genérico (Escrita, Lore & Pixel Art)

1. **Linguagem Humana & Natural:** Nunca invente compostos artificiais nem repita palavras-chave da metáfora em situações cotidianas. Leia cada fala em voz alta para soar como conversa real entre amigos brasileiros, respeitando integralmente os termos proibidos listados em `AGENTS.md` #2.
2. **Direção de Arte & Lore Primária por Capítulo:** Antes de escrever diálogos ou gerar/desenhar personagens de obras, bandas ou lugares reais, consulte o agente especialista do capítulo (`.agents/agents/art-cap1-praia.md` .. `art-cap7-pier.md`) e o conceito em `docs/concept-art/cap1-praia.md` .. `cap7-pier.md` para confirmar citações exatas, regras canônicas, espécie/anatomia e instrumentos reais.
3. **Zero Arte Chapada ou "AI Slop":**
   - Nunca entregue caixas `fillRect` ou ovais simples como personagens, pisos, paredes ou projéteis finais.
   - Nunca agrupe múltiplos personagens ou bandas num único retrato genérico; cada falante deve ter seu próprio retrato `64×64` sombreado com 3–4 tons e traços únicos.
   - No pipeline Nano Banana (`scripts/build-assets.mjs`), **nunca** use *downsampling* bilinear/`lanczos3`: use `resampleNearestCenter`, remoção de fundo exterior (`removeExteriorBgFloodFill`) + supressão de *green spill*, limpeza de contorno `#181425` (`cleanExteriorOutline`) e quantização com **`dither: 0`** em **Endesga-32** (`<= 256` cores, `.webp` *lossless*, alfa binário em sprites).
   - Construa terrenos em `scripts/lib/tileset-builder.mjs` e `src/overworld/tilemap.ts` com variantes por hash espacial (`hash2`), autotiling cardinal 4-bit (N/E/S/W) e objetos ordenados por profundidade (*Y-sorting*).
