# Concept Art & Lore Bible — Capítulo 4: Beco da Cidade Baixa & Palco

**Projeto:** *Quando o Mar Acende — 12 de Janeiro*  
**Zona:** `zona4` (`content/maps/zona4_cidade_baixa_palco.json`)  
**BGM:** `astra_garrafa_klein` (78 BPM, Dm) & `warpaint_undertow_blue` (92 BPM)  
**Orçamento & Formato:** Pixel Art HD indexado estritamente à paleta **Endesga-32** (`assets-raw/palettes/endesga-32.json`), exportado em `.webp` lossless com contorno limpo em `#181425`.

---

## 1. Pesquisa Primária de Lore & Referências Reais

### 1.1 Cidade Baixa (Porto Alegre) & Vibe do Bar Glória
- **Geografia & Atmosfera:** A **Cidade Baixa (CB)** é o bairro boêmio clássico de Porto Alegre (entre o Centro Histórico e o Parque da Redenção), estruturado pelas ruas **General Lima e Silva**, **João Alfredo** e **da República**. É marcada por casarões antigos do fim do século XIX / início do XX convertidos em bares e casas de show, fachadas desgastadas, **tijolos à vista**, calçamento de paralelepípedos, lamparinas quentes, cartazes colados em muros e cultura de rua noturna.
- **Bar / Clube Glória:** Situado na **Rua General Lima e Silva** (borda da Cidade Baixa com o Centro), o histórico espaço alternativo/LGBTQIA+ e casa noturna em casarão antigo inspirou o cartaz de cena `z4_bar_gloria` (`"Bar Glória — Garrafa de Klein (78 BPM, Dm)"`).
- **Tradução Visual no Jogo:** Um beco externo de paralelepípedo e tijolos vermelhos envelhecidos (`#be4a2f`, `#733e39`) abre diretamente para um palco íntimo de clube boêmio, iluminado por cordões de lâmpadas âmbar (`#feae34`) e um vitral triangular monumental ao fundo.

### 1.2 Astra Centauri (*Garrafa de Klein* / *Pelas Minhas Mãos*)
- **Identidade Real:** Banda de rock alternativo de **Porto Alegre (RS)** com influências experimentais, blues e folk, que já se apresentou em espaços icônicos da Cidade Baixa como o **Glória** (Rua Lima e Silva).
- **Integrantes Representados no Cap. 4:**
  - **Álvaro Lázaro:** Vocais, guitarra e teclado — presença calorosa de frontman indie porto-alegrense, camisa aberta/jaqueta casual sobre camiseta escura, cabelo castanho-escuro curto bagunçado.
  - **Isabela Augusto:** Teclado e vocais — expressão acolhedora e luminosa, cabelo longo ondulado castanho-escuro, posicionada junto ao sintetizador/teclado e microfone de pedestal.
- **Estética Visual (*Garrafa de Klein* & *Pelas Minhas Mãos*):**
  - O vitral triangular ao fundo do palco projeta uma **Garrafa de Klein** (superfície topológica não orientável onde interior e exterior são contínuos — espelhando perfeitamente o diálogo da `z4_isabela` e da `z3_garrafa_klein` sobre dentro e fora sem fronteira).
  - Paleta assinatura do vitral: **rosa/magenta (`#b55088` / `#f6757a`)** e **ciano luminoso (`#2ce8f5` / `#0099db`)** divididos em facetas triangulares com chumbo escuro (`#181425`).

### 1.3 Warpaint (Silhuetas & Equipamento Canônico)
Todas as quatro integrantes mantêm estética art-rock / pós-punk / dream-pop autêntica (sem glamour pop artificial) e **equipamento historicamente fiel**:

| Integrante | Papel | Instrumento Canônico & Nota de Compatibilidade | Aparência & Traços Únicos |
| :--- | :--- | :--- | :--- |
| **Emily Kokal** | Voz, Guitarra | **1966 Olympic White Fender Jaguar** (corpo *offset*, escudo tortoise `#733e39`, placas cromadas `#c0cbdc`, ponte Mastery, braço único reto com 6 tarraxas em linha). | Cabelo castanho ondulado/texturizado emoldurando o rosto (evitar franja reta pesada), postura etérea inclinada sobre o pedal de delay. |
| **Jenny Lee Lindberg** | Baixo, Voz | **Primário (`main.ink` `z4_jennylee`):** **Rickenbacker 4001** (corpo *cresting wave* preto com escudo branco / Jetglo white-on-black, 4 tarraxas 2+2, marcações *sharkfin*).<br>**Secundário (`AGENTS.md` #4):** **Fender Precision Bass** (corpo clássico *split-coil*, headstock 4-em-linha). *Documentação:* manter a silhueta do **Rickenbacker 4001** como padrão principal da cena `z4_jennylee` (ou **Precision Bass** limpo como variação aceita), **sempre** com braço único de 4 cordas bem definido e zero mistura híbrida entre os dois corpos. | Cabelo escuro liso/longo (frequentemente com franja escura marcada — **nunca loira**), postura altiva e hipnótica no groove. |
| **Theresa Wayman** | Guitarra, Voz | **1966 Dakota Red Fender Mustang** (corpo *offset* compacto em vermelho `#e43b44` / sombra `#a22633`, escudo branco/pérola `#ead4aa`, dois captadores *single-coil* inclinados, headstock Fender pequeno 6-em-linha). | Cabelo castanho-escuro em camadas onduladas com franja leve despojada, atitude rock direta. |
| **Stella Mozgawa** | Bateria | Kit compacto vintage com caixa de alumínio escovado **Ludwig Acrolite** (`#8b9bb4` / `#c0cbdc`), bumbo creme/madeira (`#ead4aa` / `#b86f50`) e pratos bronze **Istanbul** (`#feae34` / `#fee761`) em estantes finas metálicas (`#5a6988`). | Cabelo curto ou preso de forma prática para tocar com energia, olhar focado atrás dos pratos. |

### 1.4 Protagonista na Plateia (`cap4_palco_bandas`)
- **Nathália:** Estudante de Engenharia de Bioprocessos e Biotecnologia, **cabelo liso escuro/castanho**, humor natural que se emociona fácil ao vivo. Aparece na **primeira fila (borda inferior)** de costas/três-quartos erguendo a mão e vibrando com o show conjunto.

---

## 2. Âncoras de Paleta Endesga-32 (`endesga-32.json`)

| Função Visual | Hex | Token (`palette.ts`) | Uso Obrigatório |
| :--- | :--- | :--- | :--- |
| Sombras noturnas & contorno 1px | `#181425` | `bg` | Outline externo de personagens/instrumentos, teto do clube, fundo do palco |
| Vitral Rosa / Magenta | `#b55088` | `plum` | Vidros triangulares rosa, feixe esquerdo do palco (`rgba(181,80,136,0.12)`) |
| Magenta sombra / Veludo | `#68386c` | `velvet` | Piso de veludo da pista (`tile 9`), sombra do vitral rosa |
| Rosa brilho especular | `#f6757a` | `blossom` | Borda de luz rosa nos músicos e na Garrafa de Klein |
| Vitral Ciano / Klein Glow | `#2ce8f5` | `cyanGlow` | Vidros ciano, projeção central da Garrafa de Klein, feixe direito |
| Ciano médio / profundo | `#0099db` / `#124e89` | `seaBright` / `seaDeep` | Facetas intermediárias da garrafa, jeans escuros, sombras frias |
| Âmbar quente de palco | `#feae34` | `amber` | Refletores quentes, lâmpadas do beco, pratos Istanbul, detalhe dourado |
| Laranja / Ouro de foco | `#f77622` / `#fee761` | `alertOrange` / `gold` | Halo dos spots, filamentos, título/acentos na caixa de diálogo |
| Tijolos da Cidade Baixa | `#be4a2f` / `#d77643` / `#733e39` / `#3e2731` | — / `woodDark` / `bark` | Paredes laterais de tijolo aparente do beco e clube |
| Madeira do palco & pele | `#b86f50` / `#e8b796` / `#c28569` | `sandShadow` / `skin` / `skinShadow` | Tábuas gastas do tablado e sombreamento facial em 3 tons |
| Instrumentos brancos / vermelhos | `#ffffff` / `#ead4aa` / `#e43b44` / `#a22633` | `white` / `sandLight` / `soulRed` / `crimsonDark` | Olympic White Jaguar, Dakota Red Mustang, ferragens cromadas (`#8b9bb4`, `#c0cbdc`) |

> **Regra WCAG (UI sobre `#181425`):** Nunca usar `#e43b44` para texto pequeno; usar `#feae34` (`9,71:1`) ou `#f77622` (`6,49:1`). Usar `#e43b44` apenas como cor de corpo da Mustang 66.

---

## 3. Regras Anti-"AI Slop" (Checklist Obrigatório de QA Visual)

1. **Silhuetas Limpas de Instrumentos:**
   - **Proibido** braços de guitarra/baixo tortos, curvados como banana, com dois *fretboards* paralelos, cordas soltas flutuando fora da escala ou *headstocks* bifurcados.
   - Guitarra (Jaguar / Mustang) deve ter **1 corpo offset claro + 1 braço reto fino + 1 headstock pequeno com 6 tarraxas em linha**.
   - Baixo (Rickenbacker 4001 ou Precision Bass) deve ter **1 braço mais longo e reto + 4 tarraxas visíveis** (sem 6 cordas/tarraxas de guitarra).
   - Bateria da Stella deve ter **estantes finas conectadas ao chão** (sem pratos flutuando no ar) e uma caixa prateada distinta (Ludwig Acrolite) à frente do bumbo.
2. **Pixel Art Genuíno (16-bit / GBA):**
   - Grades de pixels nítidas, *dithering* sutil apenas em feixes de luz e vitral, **zero** suavização vetorial, **zero** blur gaussiano ou pinceladas digitais modernas.
   - Sombreamento mínimo de **3 a 4 tons** por superfície (sem `fillRect` chapado em cenários ou retratos).
3. **Retratos Individuais (`64×64` `.webp`):**
   - **Proibido** fundir dois integrantes no mesmo retrato. Cada falante (`alvaro_astra`, `isabela_astra`, `warpaint_emily`, `warpaint_jennylee`, `warpaint_theresa`, `warpaint_stella`) tem seu próprio quadro `1:1` com fundo escuro `#181425` / acento temático do vitral.
4. **Fidelidade de Cabelo & Fisionomia:**
   - Emily Kokal = ondulado castanho; Jenny Lee = escuro liso/franja (nunca loira); Theresa = castanho em camadas; Stella = curto/preso prático; Álvaro = castanho-escuro curto bagunçado; Isabela = longo ondulado castanho; Nathália = liso escuro/castanho.

---

## 4. Especificações de Prompts Nano Banana (Pixel Art)

### 4.1 Cutscene Principal — `cap4_palco_bandas.png`
- **Destino no Build:** `assets-raw/generated/cap4_palco_bandas.jpg` → `public/assets/cutscenes/cap4_palco_bandas.webp` (`480×320`, `3:2`)
- **AspectRatio:** `3:2`
- **Prompt Nano Banana:**
```text
Crisp 16-bit GBA pixel art cutscene illustration, 3:2 aspect ratio, strictly limited to Endesga-32 color palette (#181425 deep night shadows, #b55088 magenta pink, #2ce8f5 glowing cyan, #feae34 warm stage amber, #be4a2f terracotta brick, #733e39 worn wood). Interior of a cozy bohemian brick rock club inspired by Cidade Baixa Porto Alegre: exposed weathered terracotta brick side walls with tiny vintage gig posters ("Bar Glória"), dark iron rafters, warm amber string lights, and worn wooden stage planks. Dominating the upper back wall is a large glowing triangular stained-glass window featuring an iridescent pink (#b55088) and cyan (#2ce8f5) Klein bottle (Garrafa de Klein) geometric motif casting soft dithered pink and cyan light beams across the stage. On the wooden stage, two bands share the spotlight cleanly spaced with zero overlapping limbs: on the left-center, Warpaint — Emily Kokal with wavy brown hair playing a 1966 Olympic White Fender Jaguar (offset body, tortoiseshell pickguard), Jenny Lee Lindberg with sleek dark hair and bangs playing a black-and-white Rickenbacker 4001 bass, Theresa Wayman with tousled layered dark-brown hair playing a 1966 Dakota Red Fender Mustang, and Stella Mozgawa with short practical hair at a compact vintage drum kit with silver-aluminum Ludwig Acrolite snare and bronze Istanbul cymbals on thin dark stands. On the right-center, Astra Centauri — Álvaro Lázaro (short tousled dark hair, open dark overshirt) singing/playing guitar alongside Isabela Augusto (long wavy dark-brown hair) at a glowing stage keyboard/synth with mic stand. In the bottom foreground (front row crowd silhouette facing the stage), Nathália with straight dark-brown hair raises both hands cheering happily. Crisp 1px #181425 outlines, 3-tone cel pixel shading, authentic hand-pixelled retro aesthetic. STRICTLY NO warped or bent guitar necks, NO double fretboards, NO extra headstocks, NO floating cymbals, NO blurry gradients, NO text overlays.
```

---

### 4.2 Retratos Individuais (`64×64` `.webp`, `1:1`)
*Nota de Pipeline:* No `scripts/build-assets.mjs`, os 6 retratos compõem `portraits_sheet_2.jpg` (grade `4×4`, posições `[1,2]`, `[2,2]`, `[3,2]`, `[0,3]`, `[1,3]`, `[2,3]`). Ao gerar individualmente ou em sheet, manter enquadramento busto/ombros centralizado, fundo `#181425` com sutil brilho de vitral (`#b55088` / `#2ce8f5` / `#feae34`), 3–4 tons de pele (`#e8b796`, `#c28569`, `#733e39`) e contorno `#181425`.

#### 1) `alvaro_astra` (`alvaro_astra.webp`)
```text
Crisp 16-bit pixel art character bust portrait, 1:1 square, 64x64 pixel density, Endesga-32 palette. Álvaro Lázaro from Brazilian alt-rock band Astra Centauri (Porto Alegre): friendly charismatic young Brazilian man with short tousled dark-brown hair (#3e2731, #733e39), warm light-tan skin shaded in 3 tones (#e8b796, #c28569, #733e39), expressive eyes and relaxed grin, wearing a dark indigo open overshirt (#124e89, #262b44) over a charcoal tee (#181425) with a thin guitar strap across one shoulder. Dark #181425 background with subtle pink (#b55088) and cyan (#2ce8f5) stained-glass rim light. Crisp 1px #181425 pixel outline, zero smooth gradients, zero text.
```

#### 2) `isabela_astra` (`isabela_astra.webp`)
```text
Crisp 16-bit pixel art character bust portrait, 1:1 square, 64x64 pixel density, Endesga-32 palette. Isabela Augusto from Brazilian alt-rock band Astra Centauri (Porto Alegre): warm, radiant young Brazilian woman with long wavy chestnut-brown hair (#733e39, #3e2731, #b86f50), expressive bright eyes and genuine smile, shaded skin (#e8b796, #c28569), wearing a stylish vintage velvet-plum top (#68386c, #b55088) with subtle stage amber (#feae34) and cyan (#2ce8f5) rim highlights from a Klein-bottle stained-glass window behind her. Dark #181425 background, crisp 1px pixel outline, zero blur, zero text.
```

#### 3) `warpaint_emily` (`warpaint_emily.webp`)
```text
Crisp 16-bit pixel art character bust portrait, 1:1 square, 64x64 pixel density, Endesga-32 palette. Emily Kokal of indie rock band Warpaint: dreamy, soulful expression, textured wavy chestnut-brown hair (#733e39, #b86f50, #3e2731) framing her face naturally (no blunt flat bangs), 3-tone shaded fair-warm skin (#ead4aa, #e8b796, #c28569), wearing a dark vintage bohemian top (#262b44, #3e2731) with a glimpse of an Olympic White Fender Jaguar guitar strap and cream horn at the bottom corner. Moody #181425 background lit with subtle warm stage amber (#feae34) and magenta (#b55088) rim pixels. Crisp 1px pixel outline, zero warped guitar details, zero text.
```

#### 4) `warpaint_jennylee` (`warpaint_jennylee.webp`)
```text
Crisp 16-bit pixel art character bust portrait, 1:1 square, 64x64 pixel density, Endesga-32 palette. Jenny Lee Lindberg of indie rock band Warpaint: sharp cool art-rock expression, sleek dark black-brown hair (#181425, #262b44, #3a4466) with dark bangs (strictly dark hair, never blonde), subtle smoky eye shadow, 3-tone pale-warm skin (#ead4aa, #e8b796, #c28569), minimalist dark black-slate jacket (#181425, #3a4466) with a clean white-on-black Rickenbacker bass strap edge at bottom corner. Dark #181425 background with cool cyan (#2ce8f5) and plum (#b55088) stage rim lighting. Crisp 1px pixel outline, zero blur, zero text.
```

#### 5) `warpaint_theresa` (`warpaint_theresa.webp`)
```text
Crisp 16-bit pixel art character bust portrait, 1:1 square, 64x64 pixel density, Endesga-32 palette. Theresa Wayman of indie rock band Warpaint: confident, relaxed rock grin, tousled layered dark-brown wavy hair (#3e2731, #733e39, #b86f50) with soft messy fringe, 3-tone shaded skin (#e8b796, #c28569, #733e39), dark vintage tee/jacket (#262b44, #181425) with a small glimpse of a Dakota Red (#e43b44) Fender Mustang guitar horn and strap at the lower edge. Dark #181425 background with warm amber (#feae34) and pink (#b55088) stage light rim. Crisp 1px pixel outline, zero text.
```

#### 6) `warpaint_stella` (`warpaint_stella.webp`)
```text
Crisp 16-bit pixel art character bust portrait, 1:1 square, 64x64 pixel density, Endesga-32 palette. Stella Mozgawa, drummer of Warpaint: focused, energetic drummer smile, short practical dirty-blonde/light-brown hair tucked back (#b86f50, #e4a672, #733e39), 3-tone shaded skin (#ead4aa, #e8b796, #c28569), dark sleeveless stage shirt (#262b44, #181425) holding a pair of crisp wood-toned drumsticks (#ead4aa, #b86f50) lightly crossed near her shoulder. Dark #181425 background with warm cymbal-gold (#feae34) and cyan (#2ce8f5) rim highlights. Crisp 1px pixel outline, zero extra fingers, zero text.
```

---

### 4.3 Lembranças & Colecionáveis (`320×200`, `16:10` ou `3:2` crop limpo)

#### 1) `gift_4` — Palheta Fender & Vinil Klein (`public/assets/keepsakes/gift_4.webp`)
*Referência in-game (`main.ts`):* `"Presente #4: Vinil duplo Garrafa de Klein & Undertow / Common Blue"`.
```text
Crisp 16-bit GBA pixel art collectible item showcase card, 3:2 aspect ratio, Endesga-32 palette. A wooden tabletop lit by warm amber club light (#feae34) displaying two keepsakes side by side: on the left, a glossy double vinyl record half-slipped out of an artistic sleeve printed with a glowing pink (#b55088) and cyan (#2ce8f5) triangular stained-glass Klein bottle (Garrafa de Klein) geometric emblem, the black vinyl grooves reflecting crisp cyan and pink specular pixels (#2ce8f5, #f6757a); resting diagonally in the foreground, a classic tortoiseshell-and-cream Fender guitar pick (#733e39, #feae34, #ead4aa) and a tiny Olympic White miniature Jaguar pin (#ffffff, #ead4aa). Crisp 1px #181425 outlines, 3-tone pixel shading, cozy birthday gift aesthetic, zero readable garbled text, zero smooth blur.
```

#### 2) `photo_4` — Show na Cidade Baixa (`public/assets/keepsakes/photo_4.webp`)
*Referência in-game (`biopedex.ts` / `main.ts`):* `"Álbum #4: Palco Vitral — Astra Centauri & Warpaint"`.
```text
Crisp 16-bit pixel art instant-photo snapshot inside a slightly tilted cream Polaroid frame (#ead4aa, #c0cbdc) resting on dark slate (#181425, #262b44), 3:2 aspect ratio, Endesga-32 palette. Inside the photo frame: a candid live-concert view from the front row of a bohemian Cidade Baixa brick club stage — glowing pink (#b55088) and cyan (#2ce8f5) triangular stained-glass Klein bottle window above, warm amber spotlights (#feae34), Warpaint guitarists with clean white Jaguar and red Mustang silhouettes beside Astra Centauri's Álvaro and Isabela at the keyboard, plus a tiny emerald-green gecko director clapperboard silhouette peeking cheerfully at the bottom corner of the photo border. Crisp pixel art, 1px outlines, zero warped instruments, zero garbled text.
```

---

### 4.4 Tiles de Cenário (`16×16` seamless, `tilemap.ts`)

| Tile ID (`tilemap.ts`) | Nome & Uso em `zona4` | Âncoras Endesga-32 | Especificação Pixel-a-Pixel & Prompt Nano Banana |
| :--- | :--- | :--- | :--- |
| **Tile `8`** | **Rua de Paralelepípedos da Cidade Baixa** (*Cobblestone street*) | `#262b44` (rejunte), `#3a4466` (pedra base), `#5a6988` (borda iluminada), `#181425` (fenda), toque `#b55088` / `#2ce8f5` (reflexo úmido do vitral perto do clube) | Padrão *staggered running-bond* `16×16` sem emenda: 4 pedras arredondadas irregulares por tile com chanfro superior em `#5a6988` (1px) e sombra inferior em `#262b44`, evitando retângulos rígidos chapados. |
| **Tile `13`** | **Tablado de Madeira do Palco** (*Stage wood floor*) | `#3e2731` (frestas), `#733e39` (tábua base), `#b86f50` (desgaste central), `#feae34` (reflexo quente de ribalta nos pregos) | Tábuas horizontais alternadas (`16×16` seamless): duas faixas de 7px com juntas verticais desencontradas, veios sutis em `#b86f50` (2–3px) e pequenos rebites escuros `#181425`. |
| **Tile `9`** | **Pista de Dança em Veludo & Pedra Dourada** (*Velvet dance-floor*) | `#68386c` (veludo base), `#b55088` (trama acetinada), `#3a4466` (moldura de pedra), `#feae34` / `#fee761` (florão central dourado) | Moldura externa de pedra fria `#3a4466` (1px), tapete interno em veludo `#68386c` com brilho diagonal `#b55088` e micro-ornamento central `2×2` em `#feae34` alinhado em grade de 3×3 tiles. |

**Prompt Unificado para Sheet de Tiles `16×16` (Cidade Baixa Pack):**
```text
Top-down 2D RPG seamless 16x16 pixel art tileset sheet on a clean grid, Endesga-32 palette, zero anti-aliasing, zero smooth gradients. Includes: (1) weathered Cidade Baixa Porto Alegre cobblestone street tiles (#262b44 mortar, #3a4466 stones, #5a6988 top bevels) in staggered organic bond; (2) worn bohemian club stage wooden plank tiles (#3e2731 seams, #733e39 oak planks, #b86f50 stage wear, #181425 nail dots); (3) ornate plum velvet and slate dance-floor tiles (#68386c velvet, #b55088 sheen, #3a4466 stone border, #feae34 tiny corner gold inlays); and (4) weathered terracotta brick club wall tiles (#be4a2f, #d77643, #733e39, #3e2731) with tiny gig-poster accent tile. Strictly pixel-locked 16x16 boundaries, seamless edges.
```

---

## 5. Checklist de Integração & QA (Pipeline)

1. Gerar/atualizar assets brutos em `assets-raw/generated/` respeitando exatamente os recortes de `scripts/build-assets.mjs`.
2. Executar `node scripts/build-assets.mjs` para quantizar a `<= 256` cores (Endesga-32) e exportar `.webp` lossless em `public/assets/`.
3. Rodar `node scripts/optimize-media.mjs --check` (`0` pixels fora da paleta) e `node scripts/check-budget.mjs` (bundle dentro do orçamento).
4. Inspecionar em `390×844` no navegador:
   - `cap4_palco_bandas.webp`: conferir tijolo da Cidade Baixa, vitral Garrafa de Klein rosa+ciano, 4 integrantes da Warpaint com instrumentos corretos e braços retos, Álvaro & Isabela, e Nathália vibrando na primeira fila.
   - 6 retratos individuais em caixa `#181425` (zero fusão de personagens, texto em `#feae34` / `#f77622`).
   - `gift_4.webp` e `photo_4.webp` no modal de lembranças e no Álbum da Biopédex.
