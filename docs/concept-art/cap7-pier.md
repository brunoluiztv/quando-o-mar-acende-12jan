# Concept Art & Bíblia Visual — Capítulo 7: Grande Píer Estrelado (12/01), Tela Inicial & Cartão Belle Époque

> **Referência técnica de engine:** No roteiro (`content/story/drafts/main.ink`), no mapa (`content/maps/zona6_pier.json`) e no pipeline (`scripts/build-assets.mjs`), o clímax do Grande Píer corresponde à `zona6` / cutscene `cap6_pier_12jan` e aos keepsakes `gift_6` / `photo_6`. Este documento unifica a direção de arte de **Capítulo 7 — Grande Píer Estrelado (12 de Janeiro) + Tela Inicial & Cartão Belle Époque**.

---

## 1. Pesquisa Primária de Lore & Estética

### 1.1 Papelaria Belle Époque & Art Nouveau (`N • 12/01`)
- **Contexto histórico-visual:** A *Belle Époque* (1870–1914) aliada ao *Art Nouveau* (Alphonse Mucha, René Lalique, Georges Fouquet) rejeita linhas rígidas em favor de **curvas *whiplash* orgânicas**, hastes botânicas sinuosas, molduras em arco e **simetria ornamental rigorosa** em brasões, ex-líbris e divisores tipográficos.
- **Materiais de papelaria fina:**
  - **Papel:** Algodão pesado com borda rasgada artesanal (*deckled edge*) em creme/pergaminho quente (`#ead4aa` / `#e4a672`), nunca branco clínico puro no corpo da carta.
  - **Folha de ouro (*feuille d'or*) & filigrana:** Fios metálicos entrelaçados em arabescos e vinhas, aplicados em bordas, divisores e realces discretos (`#feae34` base dourada, `#fee761` brilho especular, `#b86f50` sombra oxidada).
  - **Lacre de cera (*cire à cacheter*):** Cera vermelha profunda *sang-de-bœuf* (`#a22633` corpo, `#e43b44` bisel iluminado, `#733e39` cavidade de sombra), estampada com monograma `N • 12/01` em alto-relevo destacado com pigmento ouro metálico (`#fee761`).

### 1.2 Garrafa de Klein + Coruja + Onda no Brasão (`card_crest`)
- **Topologia da Garrafa de Klein:** Superfície fechada **não-orientável** e sem bordas — não possui "lado de dentro" nem "lado de fora" distintos. Em imersão 3D em vidro borossilicato, o gargalo curva-se e atravessa suavemente a parede lateral (*nexus* de auto-interseção) para se fundir à base interna. Visualmente, exige contornos contínuos translúcidos com refração ciano (`#2ce8f5` / `#0099db` / `#ffffff`).
- **Síntese simbólica do brasão:**
  1. **Coruja Sábia (Ga'Hoole / Soren):** Eixo central de simetria ornamental *Art Nouveau* (penas em arco, olhos atentos).
  2. **Garrafa de Klein:** Símbolo científico-poético compartilhado entre a biotecnologia/ciência e a música (*Astra Centauri*), sem fronteira entre o mundo interior e o mundo lá fora.
  3. **Onda Bioluminescente (`#2ce8f5`):** Referência à *Aliivibrio fischeri* acendendo em conjunto na costa de `12/01`.

### 1.3 Píer Costeiro de Madeira, Farol & Bioluminescência Noturna
- **Madeira molhada pelo sereno:** Pranchas gastas pelo sal (`#3e2731` frestas, `#733e39` base, `#b86f50` veio iluminado) com **pregos e cabeços de latão** (`#feae34`) refletindo as lanternas.
- **Iluminação dupla (Quente × Fria):**
  - **Luz quente superior/lateral:** Varal de lanternas âmbar (`#feae34` / `#fee761`) e **feixe rotativo de farol costeiro** cortando a bruma noturna com um cone dourado-creme sobre a água escura (`#181425` / `#124e89`).
  - **Luz fria inferior:** Ondas de *Aliivibrio fischeri* em torno dos pilares com cracas, acendendo em ciano elétrico (`#2ce8f5` e `#0099db` com faíscas `#ffffff`) ao bater na madeira.

### 1.4 Anatomia da Molly (Gata Preta Estilo Bombay)
- **Anatomia canônica (*Bombay / "Parlor Panther"*):**
  - Pelagem **curtíssima, rente ao corpo e ultra-lustrosa** ("couro envernizado"), corpo compacto e surpreendentemente robusto/musculoso, cabeça arredondada com leve *break* nasal, orelhas médias de pontas arredondadas levemente inclinadas para a frente e cauda reta afunilando suavemente.
  - **Nariz e almofadinhas das patas estritamente pretos**, sem manchas claras no focinho.
  - **Olhos grandes, redondos e bem espaçados** em dourado-cobre vívido (`#fee761` / `#feae34` / `#f77622`) com brilho especular branco (`#ffffff`) e pupila vertical nítida (`#181425`).
  - **Acessório identificador:** Coleira vermelha (`#e43b44` / `#a22633`) com pequeno guizo dourado (`#fee761`).
- **Solução anti-camuflagem no `#181425`:** Como `#181425` é o preto-roxo base do jogo, **nunca** pinte Molly como silhueta chapada `#181425`. Construa volume com `#262b44` (meio-tom), `#3a4466` / `#5a6988` (brilho acetinado da pelagem Bombay no topo da cabeça, orelhas, dorso e cauda) e um **rim light contínuo de `1 px`** em `#fee761` (luz de lanterna/velas) ou `#2ce8f5` (reflexo do mar).

### 1.5 Bruno, Nathália & Bolo de Aniversário (`12/01`)
- **Bruno:** Cabelo escuro cacheado volumoso (`#181425` / `#3e2731` / `#733e39`), óculos de aro nítido com brilho `#c0cbdc`/`#ffffff`, **moletom vermelho** (`#e43b44` / `#a22633`) com **estampa de gatinho** no peito (`#ffffff` / `#fee761`), calça escura (`#262b44` / `#3a4466`), **tênis vermelhos** estilo All Stars (`#e43b44` + biqueira e cadarço `#ffffff`).
- **Nathália:** Cabelo liso castanho-escuro (`#3e2731` / `#733e39` / `#b86f50`), expressão esperta que derrete ao ver bichinhos, roupas costeiras leves em azul/creme (`#124e89` / `#ead4aa`), pele `#e8b796` / `#c28569`.
- **Bolo `12/01`:** Cobertura creme e frutas vermelhas (`#ead4aa` / `#f6757a` / `#c28569`) iluminada por **velas azul-ciano luminosas** (`#2ce8f5` haste/halo, `#0099db` sombra da vela, `#fee761` / `#ffffff` ponta da chama), criando chiaroscuro ciano + âmbar sobre a madeira do píer.

---

## 2. Âncoras Estritas da Paleta Endesga-32

Fonte: `assets-raw/palettes/endesga-32.json` (32 cores exatas).

| Domínio Visual | Sombra / Contorno | Meio-Tom | Luz / Acento | Observação Técnica |
| :--- | :--- | :--- | :--- | :--- |
| **Céu Noturno & Mar Profundo** | `#181425`, `#262b44` | `#3a4466`, `#124e89` | `#5a6988`, `#0099db` | Base noturna do píer e da tela inicial |
| **Bioluminescência & Velas Ciano** | `#124e89` | `#0099db` | `#2ce8f5`, `#ffffff` | Espectro 450–490 nm + velas do bolo |
| **Píer de Madeira & Latão** | `#3e2731` | `#733e39`, `#b86f50` | `#e4a672`, `#feae34` | Pranchas úmidas + pregos de latão `#feae34` |
| **Lanternas, Farol & Ouro Belle Époque** | `#733e39`, `#b86f50` | `#f77622`, `#feae34` | `#fee761`, `#ffffff` | Filigranas, feixe do farol e confetes |
| **Papelaria & Lacre `N • 12/01`** | `#733e39`, `#a22633` | `#e4a672`, `#e43b44` | `#ead4aa`, `#fee761` | Papel algodão `#ead4aa` + cera `#a22633`/`#e43b44` |
| **Molly (Gata Bombay Preta)** | `#181425`, `#262b44` | `#3a4466`, `#5a6988` | `#fee761`, `#2ce8f5` | **Obrigatório** brilho `#3a4466`/`#5a6988` + rim `1px` |
| **Olhos & Coleira da Molly** | `#a22633`, `#f77622` | `#e43b44`, `#feae34` | `#fee761`, `#ffffff` | Olhos dourados gigantes + coleira vermelha |
| **Bruno (Moletom, Óculos, Tênis)** | `#3e2731`, `#a22633` | `#e43b44`, `#c28569` | `#e8b796`, `#ffffff` | Estampa de gato `#ffffff`/`#fee761` no peito |
| **Nathália** | `#3e2731`, `#c28569` | `#733e39`, `#e8b796` | `#124e89`, `#ead4aa` | Cabelo liso escuro/castanho |
| **Pele & Bolo** | `#c28569`, `#b86f50` | `#e8b796`, `#f6757a` | `#ead4aa`, `#ffffff` | Nunca usar sombras cinzentas sujas na pele |
| **UI / WCAG em `#181425`** | `#181425` | `#f77622` (6,49:1) | `#feae34` (9,71:1) | Proibido `#e43b44` em texto pequeno sobre `#181425` |

---

## 3. Regras Anti-"AI Slop" & Controle de Qualidade Pixel-Art

1. **Grid & Nitidez:**
   - Canvas lógico `270×480 px` (`image-rendering: pixelated`, `ctx.imageSmoothingEnabled = false`).
   - Nenhum sprite/retrato pode ter pinceladas borradas, anti-aliasing suave, *bloom* fotográfico de IA ou mistura de resoluções de pixel (*mixels*).
   - Todas as texturas exportadas em `public/assets/` devem passar em `node scripts/optimize-media.mjs --check`: `<= 256` cores indexadas e alfa estritamente binário (`0` ou `255`) em `sprites/`.
2. **Retratos Individuais (`64×64` `.webp`):**
   - Cada falante e expressão tem seu próprio retrato isolado em busto/ombros, com sombreamento em **3–4 tons** e fundo noturno escuro (`#181425` / `#262b44`) com halo sutil.
   - **Proibido** agrupar vários personagens num mesmo retrato (inclusive `futuro_amigo` deve representar claramente **um(a) colega/representante carismático(a) de Biotech** ou silhuetas secundárias desfocadas atrás de um único rosto principal focalizado, nunca dois rostos colados competindo pelo centro).
   - Nota de pipeline: `scripts/build-assets.mjs` exporta e `scripts/optimize-media.mjs` valida todos os retratos em `public/assets/portraits/*.webp` estritamente em `64×64` (clusters de pixels limpos, sem ruído de 1 px perdido).
3. **Molly Nunca Invisível:**
   - Em `boss_molly_gifts`, `molly_curiosa`, `molly_ronronando`, `bruno_laptop_desk` e `cap6_pier_12jan`, **nunca** use fundo preto puro sem separação. O contorno externo da Molly deve ter **no mínimo 1 px de separação tonal** (`#3a4466` / `#5a6988` no pelo + `#fee761` ou `#2ce8f5` de rim light nas bordas voltadas para velas/mar).
4. **Tom de Aniversário (`12/01`):**
   - Expressões de amizade cúmplice, humor leve, orgulho carinhoso e encantamento por bichinhos. Zero poses ou olhares de romance de casal.

---

## 4. Especificações Exatas de Prompts Nano Banana

> **Prefixo Global Obrigatório (anexar mentalmente ou no cabeçalho de cada geração Nano Banana):**
> `Authentic 16-bit / GBA pixel art, crisp nearest-neighbor pixel clusters, strict Endesga-32 palette (#181425 midnight navy, #262b44 slate night, #2ce8f5 bioluminescent cyan, #feae34 amber, #fee761 warm gold, #e43b44 crimson, #ead4aa parchment), NO anti-aliasing, NO smooth gradients, NO mixed pixel sizes (no mixels), NO modern AI blur, clean readable silhouettes.`

---

### 4.1 Cutscene Principal — `cap6_pier_12jan.png` (`3:2`, alvo `480×320 .webp`)

- **Uso no jogo:** Entrada da `zona6` (`#cutscene:cap6_pier_12jan`).
- **Composição:** Píer de madeira envelhecida em perspectiva diagonal leve avançando sobre o mar noturno. Céu estrelado profundo (`#181425` / `#262b44`) com constelações finas (`#c0cbdc` / `#fee761`). À esquerda ao fundo, um farol costeiro projeta um feixe quente dourado (`#fee761` / `#ead4aa`) sobre o mar. Na água abaixo do píer, ondas quebram em brilho bioluminescente `#2ce8f5` / `#0099db`. Varal de lanternas âmbar (`#feae34`) acima. No centro-primeiro plano do deck: mesa baixa com bolo de aniversário (`#ead4aa` / `#f6757a`) com velas azuis luminosas (`#2ce8f5`), Bruno (cabelo escuro cacheado, óculos, moletom vermelho com estampa de gato branco, tênis vermelhos) sorrindo ao lado da Molly (gata Bombay preta lustrosa com destaque `#3a4466`/`#5a6988`, olhos amarelo-dourados enormes `#fee761`, coleira vermelha `#e43b44` e rim light dourado), Nathália (cabelo liso castanho-escuro, sorriso emocionado) e Soren (coruja-das-torres branca com elmo de Ga'Hoole) celebrando com amigos ao redor (silhuetas distintas e bem espaçadas).
- **Prompt Nano Banana:**
```text
16-bit GBA pixel art cutscene illustration, 3:2 aspect ratio, 480x320 crisp pixel grid, strict Endesga-32 color palette. A grand weathered coastal wooden pier with brass lanterns extending over dark ocean waves glowing with electric #2ce8f5 bioluminescence, beneath a starry #181425 night sky and a distant coastal lighthouse sweeping a warm #fee761 golden beam across the water. In the center of the pier deck, a festive wooden table holds a cream-and-berry birthday cake lit by glowing #2ce8f5 cyan-blue candles casting cool cyan and warm amber rim light. Smiling warmly beside the cake is Bruno (young Brazilian man with curly dark brown hair, glasses, red hoodie #e43b44 with a cute white cat print on the chest, red sneakers), accompanied by Molly, a sleek black Bombay cat rendered with #262b44/#3a4466/#5a6988 satin fur shading and a crisp #fee761 golden rim light so her silhouette pops cleanly against the night, huge vivid golden-yellow eyes, and a red collar #e43b44. Across from them, Nathalia (young woman with straight dark brown hair, warm joyful smile) celebrates alongside Soren (white Barn Owl with heart-shaped facial disc and silver Ga'Hoole battle helm) and cheering friends with warm camaraderie. Hand-crafted pixel clusters, dithering only in sky/water glow, zero blur, zero anti-aliasing, authentic retro RPG finale cutscene.
```

---

### 4.2 Retratos Individuais (8 slots, grid limpo `64×64` `.webp`)

> **Regra de Layout de Sheet:** Gerar em grid quadrado alinhado (`4×2` ou células isoladas com margem de segurança >= 4% para o `sliceGrid` de `scripts/build-assets.mjs`), **1 personagem por célula**, fundo `#181425` com vinheta sutil `#262b44`, enquadramento busto/ombros voltado `3/4` para a esquerda/direita em direção à caixa de diálogo, sombreamento de 3–4 tons.

1. **`bruno_sorrindo`**
```text
64x64 crisp 16-bit pixel art character portrait, single character bust on #181425 deep navy background with subtle #262b44 halo. Bruno: young man with curly dark brown hair (#181425/#3e2731/#733e39), rectangular glasses with #c0cbdc/#ffffff pixel glint, red hoodie (#e43b44/#a22633) showing top of a white cat print, warm friendly genuine smile, #e8b796/#c28569 3-tone skin shading, warm amber #feae34 rim light on hair and shoulder. Strict Endesga-32 palette, clean 1px dark outline, zero blur.
```

2. **`bruno_emocionado`**
```text
64x64 crisp 16-bit pixel art character portrait, single character bust on #181425 deep navy background. Bruno (curly dark brown hair, glasses, red cat-print hoodie #e43b44/#a22633): touched, heartfelt expression, slightly glistening eyes behind glasses with #2ce8f5/#ffffff highlight, gentle warm smile, soft #feae34 lantern rim lighting, 3-tone Endesga-32 shading, heartfelt birthday friendship mood. Zero anti-aliasing.
```

3. **`bruno_susto_pulo`**
```text
64x64 crisp 16-bit pixel art character portrait, single character bust on #181425 deep navy background. Bruno (curly dark brown hair, glasses, red hoodie #e43b44): comical startled jump expression after being sneaked up on ("BU!"), wide surprised eyes behind slightly crooked glasses, raised shoulders, small pixel exclamation sweat drops (#2ce8f5/#ffffff), expressive eyebrows, crisp 16-bit RPG portrait style, Endesga-32 palette.
```

4. **`bruno_rindo`**
```text
64x64 crisp 16-bit pixel art character portrait, single character bust on #181425 deep navy background. Bruno (curly dark brown hair, glasses, red cat-print hoodie #e43b44): laughing heartily with eyes squinted happily behind glasses, wide joyful grin, upbeat energetic posture, warm #fee761/#feae34 rim light, crisp pixel clusters, Endesga-32 palette.
```

5. **`bruno_desconfiado`**
```text
64x64 crisp 16-bit pixel art character portrait, single character bust on #181425 deep navy background. Bruno (curly dark brown hair, glasses, red hoodie #e43b44): playfully suspicious squinting expression, one eyebrow raised, knowing half-smirk (catching Nathalia trying a second jump-scare), glint on glasses (#ffffff), 3-tone shading, Endesga-32 palette, zero blur.
```

6. **`molly_curiosa`**
```text
64x64 crisp 16-bit pixel art animal portrait, single cat head-and-shoulders on #181425 deep navy background. Molly, a sleek short-haired black Bombay cat: rounded head, medium forward-tilted rounded ears, jet-black patent-leather fur shaded strictly with #262b44 midtones, #3a4466/#5a6988 glossy fur highlights, and a crisp 1px #2ce8f5 cyan + #fee761 amber rim outline so the dark silhouette NEVER blends into the #181425 background. Huge round bright golden-yellow eyes (#fee761/#feae34/#f77622) with #ffffff catchlights and sharp vertical pupils, strictly black nose, bright red collar (#e43b44/#a22633) with tiny #fee761 gold bell, head tilted curiously. Strict Endesga-32 palette.
```

7. **`molly_ronronando`**
```text
64x64 crisp 16-bit pixel art animal portrait, single cat head-and-shoulders on #181425 deep navy background. Molly, sleek black Bombay cat with #262b44/#3a4466/#5a6988 satin fur shading and crisp 1px #fee761 warm gold rim light separating her silhouette from #181425: blissful purring expression with happy curved closed golden-lidded eyes, relaxed rounded cheeks, tiny cozy smile, bright red collar (#e43b44) with gold bell (#fee761), subtle pixel music/purr sparkles (#fee761/#2ce8f5). Strict Endesga-32 palette.
```

8. **`futuro_amigo`**
```text
64x64 crisp 16-bit pixel art character portrait on #181425 deep navy background. A cheerful, welcoming Biotech university friend (single clear foreground character bust—warm smile, casual dark teal/cream lab-campus sweater #193c3e/#ead4aa, small golden owl/bio pin on lapel, warm coastal #feae34 + #2ce8f5 dual rim light), with only subtle blurred-out lantern bokeh dots behind—NEVER merge two separate faces together. 3-tone Endesga-32 shading, crisp pixel outline.
```

---

### 4.3 Sprites de Chefe & Tela Inicial — `bosses_and_title_grid.png`

> **Regra de Chroma / Flood-Fill:** Em `scripts/build-assets.mjs`, `boss_molly_gifts` é fatiado de um grid sobre fundo sólido `#181425` (com `floodBg` que remove apenas `#181425` conectado ao exterior para preservar o preto interno do pelo da Molly!). Portanto, **o contorno externo de `boss_molly_gifts` precisa ter pixel de borda em `#262b44` / `#3a4466` / `#fee761` fechado**, sem vazamentos para dentro do corpo preto.

1. **`boss_molly_gifts` (`128×128` battle sprite, fundo sólido `#181425`)**
```text
128x128 crisp 16-bit pixel art RPG battle boss sprite centered on a SOLID flat #181425 background (no stars or gradients in background for clean exterior flood-fill). Molly, a proud sleek black Bombay cat sitting majestically atop a colorful stack of birthday gift boxes tied with satin ribbons (#e43b44 red, #0099db blue, #63c74d green, #b55088 plum, #fee761 gold bows). CRITICAL CONTRAST RULE: Molly's jet-black short coat uses #262b44 midtones, #3a4466 and #5a6988 glossy panther highlights, and a continuous crisp 1px-2px lighter rim highlight (#5a6988 / #fee761 / #2ce8f5) along her entire outer silhouette (ears, cheeks, back, tail) so her black fur POPS unmistakably off the #181425 background with zero holes! Huge vivid golden-yellow eyes (#fee761/#feae34) with sharp white catchlights, black nose, red collar #e43b44 with gold bell, playful paws batting a dangling gold ribbon. Strict Endesga-32 palette, binary alpha silhouette.
```

2. **`bruno_laptop_desk` (Asset da Tela Inicial `#title-screen`, `160×120` ou célula `1:1`/`4:3` sobre `#181425`)**
```text
Crisp 16-bit pixel art vignette sprite for the Title Screen on solid #181425 background, strict Endesga-32 palette. Bruno (curly dark brown hair, glasses reflecting #2ce8f5 cyan code glow, red cat-print hoodie #e43b44) happily coding late at night on an open pixel laptop at a warm wooden desk (#733e39/#b86f50). Beside the laptop, black Bombay cat Molly (sleek #262b44/#3a4466 fur with #2ce8f5 cyan screen glow + #fee761 warm lamp rim highlight, bright yellow eyes, red collar) is curled up cozily on the desk next to a ceramic mug and a small glowing #2ce8f5 bottle/lantern. Warm cozy nocturnal coding-a-birthday-gift atmosphere, clean pixel clusters, zero blur.
```

---

### 4.4 Keepsakes & Arte do Cartão Belle Époque

1. **`gift_6` — Cartão Selado `N • 12/01` (`3:2` / alvo `320×200 .webp`)**
```text
16-bit HD pixel art keepsake illustration, 3:2 ratio (320x200 target), strict Endesga-32 palette. Close-up overhead view on dark wooden pier planks (#3e2731/#733e39) lit by warm amber lantern light (#feae34) and subtle #2ce8f5 sea shimmer: an opulent Belle Epoque handmade cotton-cream envelope (#ead4aa/#e4a672) with deckled edges and delicate gold filigree corners (#feae34/#fee761), sealed shut with a rich glossy sang-de-boeuf crimson wax seal (#a22633/#e43b44) embossed in raised metallic gold lettering reading "N • 12/01". Resting beside the envelope is a cute enamel brooch of black Bombay cat Molly (golden-yellow eyes #fee761, #3a4466 fur sheen, red collar) and a curled crimson satin ribbon. Tactile slow-craft correspondence aesthetic, crisp pixel shading, zero blur.
```

2. **`photo_6` — Álbum #6: Festa no Píer Estrelado (`3:2` / alvo `320×200 .webp`)**
```text
16-bit HD pixel art commemorative group snapshot inside a subtle warm Polaroid/scrapbook border, 3:2 ratio (320x200 target), strict Endesga-32 palette. Nighttime celebration on the wooden coastal pier under glowing amber string lanterns (#feae34/#fee761) and #2ce8f5 bioluminescent sea spray behind the railings. Centered around the birthday cake with glowing #2ce8f5 blue candles: Nathalia (straight dark brown hair, huge happy laugh) holding Soren (Barn Owl with helm) near her shoulder, Bruno (curly hair, glasses, red cat-print hoodie, red sneakers) flashing a peace/thumbs-up sign with Molly (black Bombay cat, bright golden eyes, red collar, #3a4466/#fee761 rim light) perched happily in front, plus friends from Ga'Hoole, La Push, Cidade Baixa, and Verona cheering warmly in the background. Joyful friendship memory, crisp pixel clusters, zero blur.
```

3. **`card_crest` — Brasão Dourado Belle Époque (Coruja + Garrafa de Klein + Onda)**
```text
Crisp 16-bit HD pixel art ornamental Belle Epoque / Art Nouveau gilded crest emblem on solid #181425 (or transparent-ready) background, strict Endesga-32 palette. Symmetrical Alphonse Mucha inspired filigree medallion in antique gold leaf (#feae34/#fee761/#b86f50) framing three harmonized symbols: at the top center, a noble stylized Barn Owl with spread wings; in the middle, a luminous 3D-immersed glass Klein bottle (#2ce8f5/#0099db/#ffffff) whose continuous neck loops smoothly through its sidewall with zero boundary; at the base, a curling #2ce8f5 bioluminescent ocean wave intertwined with Art Nouveau whiplash botanical curves. Balanced ornamental symmetry, crisp 1px outlines, zero AI blur.
```

4. **`card_filigree` — Divisor Ornamental em Filigrana Dourada Belle Époque**
```text
Crisp 16-bit pixel art horizontal Art Nouveau / Belle Epoque gold-leaf filigree divider bar (wide 4:1 ratio, centered on clean solid #ead4aa parchment or transparent-ready solid #181425), strict Endesga-32 palette. Symmetrical Lalique-inspired metallic scrollwork (#b86f50 shadow, #feae34 mid gold, #fee761 specular highlight, #733e39 fine crisp outline) featuring mirrored whiplash vine tendrils, tiny stylized owl-feather flourishes, and a central diamond-cut #2ce8f5 bioluminescent cyan jewel accent. Clean pixel clusters suitable for 1x/2x integer scaling inside the digital card.
```

---

### 4.5 Tiles de Píer de Madeira, Pregos de Latão & Lanternas (`zona6_pier.json` — Tile `10` & Props)

- **Alinhamento com o código atual (`src/overworld/tilemap.ts`):**
  - **Tile `10` (`16×16 px` seamless):** Base `#3e2731` (frestas entre tábuas), duas pranchas horizontais `#733e39` com miolo iluminado `#b86f50` / `#e4a672` (veio sutil de 1–2 px, nunca bloco liso) e **pregos de latão** (`#feae34` / `#fee761`) nas extremidades `(2,3)` e `(13,11)`.
  - **Postes & Lanternas do Píer (`16×32 px` ou `32×32 px` prop, 4 frames animados):** Poste de ferro forjado/madeira escura (`#181425` / `#3a4466`) com braço em curva sutil, gaiola de latão (`#733e39` / `#feae34`), núcleo oscilante entre `#feae34` e `#fee761` com halo pixelado em *checkerboard dither* (sem gradiente borrado).
- **Prompt Nano Banana (Tileset / Sheet de Píer & Lanternas):**
```text
Crisp 16-bit pixel art top-down 3/4 RPG tileset sheet on strict 16x16 pixel grid, Endesga-32 palette only. Includes: (1) seamless 16x16 weathered coastal wooden pier planks (#3e2731 gaps, #733e39/#b86f50 damp timber grain, tiny #feae34 brass nail heads at plank ends), (2) pier edge pilings wrapped in dark barnacles and rope (#3e2731/#b86f50/#ead4aa) meeting #124e89/#0099db/#2ce8f5 bioluminescent night water foam, and (3) ornate coastal pier brass lanterns on dark wrought-iron posts (#181425/#3a4466/#feae34/#fee761) with 4-frame subtle warm flicker. Zero anti-aliasing, integer pixel grid alignment.
```

---

## 5. Checklist de Auditoria antes de Exportar (`npm run assets` / `check`)
- [ ] Todos os arquivos em `public/assets/` estão em `.webp` lossless com `<= 256` cores indexadas.
- [ ] `boss_molly_gifts.webp` não possui nenhum pixel semitransparente (`0` ou `255` apenas) e o pelo preto interno sobrevive intacto ao `floodBg` exterior.
- [ ] Todos os retratos da Molly e do Bruno têm iluminação distinta de `#181425` (nunca silhueta sumindo no fundo).
- [ ] `futuro_amigo.webp` exibe um personagem principal nítido, sem fusão bizarra de rostos.
- [ ] Orçamento total de `dist/` respeita o teto de CI (`30.720 KB / 30 MB`, ideal até `24.576 KB / 24 MB` em `scripts/check-budget.mjs`).
