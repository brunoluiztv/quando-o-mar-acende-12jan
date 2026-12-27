# Concept Art & Lore Bible — Capítulo 3: Treaty Line, La Push (2008)

**Projeto:** *Quando o Mar Acende — 12 de Janeiro*  
**Mapa / Zona:** `zona3` (`content/maps/zona3_lapush.json` — 36×38 tiles, `ambient: "mist"`, BGM: `la_push_lullaby_rain`)  
**Resolução Lógica:** `270×480 px` (Canvas 2D, `imageSmoothingEnabled = false`, `image-rendering: pixelated`)  
**Paleta Obrigatória:** `assets-raw/palettes/endesga-32.json` (máx. 256 cores por `.webp` lossless)

---

## 1. Direção de Arte & Dicotomia Atmosférica

O Capítulo 3 equilibra dois humores visuais icônicos de **La Push (First Beach, Península Olímpica, Washington)** e do filme ***Crepúsculo* (2008)** com o clímax científico de **Nathália** na praia:

1. **Lado Norte / Floresta & Cullen (Frio, Neblina de 2008):**
   - Filtro cinematográfico frio verde-azulado/ardósia inspirado na fotografia de 2008 (Catherine Hardwicke): pinheiros **Sitka spruce** e cicutas (*western hemlock*) pingando umidade, névoa baixa deslizando entre *sea stacks* escuras e areia de ardósia molhada.
   - **Regra do Tratado:** Edward e Alice permanecem estritamente atrás da placa de madeira **TREATY LINE**, sem cruzar para a areia da reserva Quileute.
2. **Lado Leste / Fogueira Quileute (Aconchego Âmbar):**
   - Troncos enormes de *driftwood* branqueados pelo sal formam assentos em volta da fogueira na praia cinza. A luz laranja-ouro (`#f77622`, `#feae34`, `#fee761`) aquece Jacob, Bella e Charlie contra o vento frio do Pacífico.
3. **Lado Sul / Enseada Escura & *Aliivibrio fischeri* (Brilho Bioluminescente):**
   - A praia começa escura (`#262b44` / `#181425`) até que Nathália ativa a reação da luciferase (`luxCDABEG`, 450–490 nm) com sua **Micropipeta P200 + autoindutor AHL**, acendendo a rebentação em azul-ciano elétrico (`#2ce8f5`, `#0099db`, `#ffffff`).

---

## 2. Notas Primárias de Lore (Referências Verificadas)

### Geografia Real — First Beach, La Push (Reserva Quileute, WA)
- **Areia & Pedras:** Praia de ardósia escura e seixos polidos molhados refletindo o céu cinza-prata do Pacífico Norte.
- ***Sea Stacks*:** Pilares rochosos escarpados emergindo diretamente da arrebentação, com topos cobertos por coníferas e base envolta em neblina.
- ***Driftwood*:** Grandes troncos e raízes de árvores antigas trazidos por tempestades de inverno, acumulados na linha da maré alta.
- **Vegetação de Encosta:** *Sitka spruce* (*Picea sitchensis*) e *western hemlock* revestidos de musgo.

### Elenco & Figurino Canônico (*Twilight*, 2008)
- **Placa *Treaty Line*:** Madeira gasta pelo sal com letreiro legível `"TREATY LINE"` / `"LA PUSH"`, marcando o limite territorial Quileute onde vampiros são proibidos de entrar.
- **Bella Swan (`bella_ironica`):** Cabelo castanho liso na altura dos ombros, **parka verde-oliva com capuz de 2008** (`#265c42`, `#3e8948`, `#193c3e`), olhar irônico seco e afetuoso.
- **Edward Cullen (`edward_treaty`):** Pele pálida quase porcelana (`#ffffff` / `#c0cbdc`), cabelo bronze-castanho desalinhado de 2008, olhos dourado-âmbar, **peacoat escuro de carvão/ardósia** (`#262b44`, `#3a4466`), postura contida atrás da linha.
- **Jacob Black (`jacob_fogueira`):** Visual pré-transformação de 2008 — cabelo escuro longo e liso, pele acobreada aquecida pela fogueira (`#b86f50`, `#e4a672`), **moletom com capuz em tom ferrugem/bordô** (`#be4a2f`, `#733e39`, `#a22633`).
- **Alice Cullen (`alice_visao`):** Corte **pixie preto espetado** (`#181425`, `#3a4466`), pele pálida, olhos âmbar expressivos, **cachecol estampado** (`#ead4aa`, `#b86f50`) sobre **jaqueta roxa/ameixa** (`#68386c`, `#b55088`), expressão divertida de quem já viu o spoiler das sete caixas.
- **Charlie Swan (`charlie_pai`):** Bigode castanho clássico (`#3e2731`, `#733e39`), expressão paternal cuidadosa, **jaqueta cáqui e azul-marinho do Departamento de Polícia de Forks** com distintivo dourado (`#feae34`) e **garrafa térmica prateada** (`#c0cbdc`, `#8b9bb4`) com chocolate quente.

### Ciência & Direção Cômica
- ***Aliivibrio fischeri*:** Bactéria marinha Gram-negativa em bastonete; emite luz azul-ciano em **450–490 nm** quando a densidade populacional acumula autoindutor AHL suficiente para ativar o operon `luxCDABEG` na presença de oxigênio.
- **Lagartixa Diretora (`lagartixa_diretora` — *Hemidactylus mabouia*):** Lagartixa-de-parede brasileira real: corpo achatado, pele granulosa com leves bandas em chevron, dedos alargados com lamelas adesivas, **olhos dourados sem pálpebras com pupila vertical preta**, boina preta de diretora e **câmera fotográfica miniatura** (além da claquete da *Lagartixa Filmes*).

---

## 3. Âncoras Endesga-32 do Capítulo 3

| Grupo Visual | Hex Endesga-32 | Uso no Capítulo |
| --- | --- | --- |
| Contorno & Breu | `#181425`, `#262b44` | Contorno 1–2px, fundo de retratos/boss, areia apagada (Tile 7) |
| Ardósia & Neblina | `#3a4466`, `#5a6988`, `#8b9bb4`, `#c0cbdc` | Areia molhada (Tile 6), *sea stacks*, peacoat do Edward, garrafa térmica |
| Floresta & Parka | `#193c3e`, `#265c42`, `#3e8948`, `#63c74d` | Pinheiros Sitka (Tile 5), parka oliva da Bella, tom base da Lagartixa |
| Madeira & Moletom | `#3e2731`, `#733e39`, `#be4a2f`, `#b86f50` | *Driftwood*, placa *Treaty Line*, moletom do Jacob, pele bronzeada |
| Fogueira & Âmbar | `#a22633`, `#f77622`, `#feae34`, `#fee761`, `#ead4aa` | Fogueira na praia, reflexos quentes, distintivo do Charlie, olhos da Alice/Lagartixa |
| Bioluminescência | `#124e89`, `#0099db`, `#2ce8f5`, `#ffffff` | Rebentação acesa (Tile 7), *boss_quorum_tide*, Garrafa de Klein (`gift_3`) |
| Acentos Cullen/Pele | `#68386c`, `#b55088`, `#e8b796`, `#c28569`, `#e4a672` | Jaqueta da Alice, peles humanas com sombreamento quente/frio |

---

## 4. Regras Anti-"AI Slop" & Auditoria dos Assets Atuais

1. **Zero gradiente borrado / zero anti-aliasing:** Toda sombra e luz deve usar clusters de pixels com transição por *dithering* ordenado ou 3–4 degraus rígidos.
2. **Nada de caixas chapadas ou retratos clonados:** Cada um dos 6 retratos (`64×64` `.webp`) tem estrutura facial, cabelo, figurino e direção de luz próprios.
3. **Extração limpa de boss:** `boss_quorum_tide` deve ter contorno externo fechado em `#181425`/`#262b44` sobre fundo sólido `#181425` para o *flood-fill* de `scripts/build-assets.mjs` não furar a espuma.
4. **Correções mapeadas sobre a geração atual (`assets-raw/generated/`):**
   - `cap3_lapush_bioluminescencia.jpg`: Incluir **Nathália** em primeiro plano acendendo a onda escura com micropipeta e rastro `#2ce8f5`, além de corrigir a parka da Bella para **verde-oliva** (`#265c42`/`#3e8948`).
   - `bella_ironica` (`portraits_sheet_2.jpg`): Ajustar jaqueta azulada atual para **parka verde-oliva de 2008**.
   - `lagartixa_diretora` (`portraits_sheet_3.jpg`): Garantir **câmera miniatura** visível (em conjunto com a boina/claquete) e pupila vertical felina bem marcada.
   - `boss_quorum_tide` (`bosses_grid.jpg`): Evoluir da onda sorridente genérica para **crista de onda ciano + vórtice circular estilo placa de Petri com microrganismos luminescentes**.
   - `gift_3` (`keepsakes_gifts_grid.jpg`): Substituir o carimbo de madeira atual por **Garrafa de Klein de vidro iridescente + Concha de La Push** sobre ardósia úmida.

---

## 5. Especificações de Prompt (Nano Banana Pixel Art)

### 5.1 Cutscene `cap3_lapush_bioluminescencia.png` (`3:2` → `480×320 .webp`)
```text
16-bit GBA / SNES handcrafted pixel art cutscene illustration, 3:2 aspect ratio, crisp pixel grid, quantized to Endesga 32 palette. Moody overcast twilight at First Beach La Push, Olympic Peninsula: towering jagged dark slate sea stacks rising from misty Pacific surf, dense moss-draped Sitka spruce and hemlock forest under cool silver-teal fog (#193c3e, #265c42, #5a6988, #8b9bb4). In the center-left, a weathered wooden sign clearly reading "TREATY LINE" marks the boundary. Left of the sign under dripping pines: pale Edward Cullen in a charcoal double-breasted peacoat (#262b44, #3a4466) and Alice Cullen with short spiky black pixie hair, patterned scarf, and plum jacket (#68386c), standing strictly behind the line. Right of the sign on bleached driftwood logs around a crackling warm bonfire (#f77622, #feae34, #fee761): long-haired teen Jacob Black in a warm russet hoodie (#be4a2f, #733e39), Bella Swan in an olive green parka (#265c42, #3e8948), and mustached Chief Charlie Swan in a Forks Police khaki-navy uniform jacket holding a silver coffee thermos. In the foreground wet dark slate shoreline, Brazilian student Nathália (straight dark brown hair, warm smile) kneels by the surf holding a micropipette as vivid glowing cyan bioluminescent waves (#2ce8f5, #0099db, #ffffff) of Aliivibrio fischeri erupt across the dark tide. Sharp pixel clusters, no blur, no soft gradients, no anti-aliasing.
```

### 5.2 Retratos (`1:1`, `64×64 .webp`, fundo `#181425`)

- **`bella_ironica`**
```text
16-bit RPG character portrait, 1:1 square, 64x64 pixel art grid aesthetic, bust-up facing slightly left on solid #181425 background, Endesga 32 palette. Bella Swan (2008): pale skin, long straight dark brown hair tucked behind one ear, dry ironic half-smirk, wearing a damp olive-green hooded parka (#265c42, #3e8948, #193c3e) over a dark shirt. Cool misty Pacific rim light (#8b9bb4), crisp 1px #181425 outline, 3-tone cel pixel shading, no blur.
```

- **`edward_treaty`**
```text
16-bit RPG character portrait, 1:1 square, 64x64 pixel art grid aesthetic, bust-up on solid #181425 background, Endesga 32 palette. Edward Cullen (2008): angular cheekbones, porcelain-pale skin (#ffffff, #c0cbdc), tousled bronze-brown hair (#733e39, #b86f50), amber-gold eyes (#feae34), wearing a dark charcoal peacoat with upturned collar (#262b44, #3a4466). Moody slate mist lighting, crisp 1px #181425 outline, 3-tone pixel shading, no blur.
```

- **`jacob_fogueira`**
```text
16-bit RPG character portrait, 1:1 square, 64x64 pixel art grid aesthetic, bust-up on solid #181425 background, Endesga 32 palette. Young Jacob Black (2008): friendly warm grin, straight long black-brown hair past shoulders (#181425, #3e2731), warm russet-tan skin (#b86f50, #e4a672), wearing a worn russet-maroon pullover hoodie (#be4a2f, #733e39, #a22633). Warm amber campfire glow (#feae34, #f77622) from bottom-left, crisp 1px #181425 outline, no blur.
```

- **`alice_visao`**
```text
16-bit RPG character portrait, 1:1 square, 64x64 pixel art grid aesthetic, bust-up on solid #181425 background, Endesga 32 palette. Alice Cullen (2008): expressive bright amber-gold eyes (#feae34), porcelain-pale skin, short spiky jet-black pixie haircut (#181425, #3a4466), cozy woven patterned scarf (#ead4aa, #b86f50) over a plum-purple jacket (#68386c, #b55088). Playful knowing smile, crisp 1px #181425 outline, no blur.
```

- **`charlie_pai`**
```text
16-bit RPG character portrait, 1:1 square, 64x64 pixel art grid aesthetic, bust-up on solid #181425 background, Endesga 32 palette. Chief Charlie Swan (2008): thick brown mustache (#3e2731, #733e39), warm protective dad expression, weathered skin, wearing a Forks Police Department khaki-tan and navy uniform jacket (#b86f50, #5a6988, #262b44) with gold badge (#feae34) and holding a silver stainless coffee thermos (#c0cbdc, #8b9bb4) near chest. Crisp 1px #181425 outline, no blur.
```

- **`lagartixa_diretora`**
```text
16-bit RPG character portrait, 1:1 square, 64x64 pixel art grid aesthetic, bust-up on solid #181425 background, Endesga 32 palette. Cute charismatic Brazilian house gecko (Hemidactylus mabouia) film director: pale olive-beige and mossy-green granular dappled skin (#63c74d, #3e8948, #ead4aa) with subtle dorsal chevron texture, big translucent golden-amber eyes with crisp vertical black slit pupils, tiny black director beret (#262b44, #3a4466), holding a miniature retro silver-and-black camera (#8b9bb4, #181425, #2ce8f5 lens glint) in adhesive-toed hands. Crisp 1px #181425 outline, no blur.
```

### 5.3 Boss Sprite `boss_quorum_tide` (`1:1`, `128×128 .webp` sobre `#181425`)
```text
16-bit Undertale / GBA pixel art battle boss sprite, centered 1:1 square on pure flat #181425 background, 128x128 pixel grid, quantized to Endesga 32 palette. Towering curling Pacific Ocean wave crest made of deep sea slate and electric bioluminescent cyan foam (#124e89, #0099db, #2ce8f5, #ffffff), twisting into a glowing circular petri-dish microbial vortex at its core filled with luminous rod-shaped Aliivibrio fischeri bacteria silhouettes and sparkling cyan droplets. Closed dark #181425/#262b44 outer silhouette edge for clean sprite extraction, zero soft glow bloom, sharp pixel dithered foam, no text.
```

### 5.4 Lembranças / Keepsakes (`16:10` → `320×200 .webp`)

- **`gift_3` — Garrafa de Klein & Concha de La Push**
```text
16-bit pixel art inventory keepsake illustration, 16:10 aspect ratio, Endesga 32 palette, crisp pixel clusters. Close-up resting on a dark wet La Push slate rock and bleached driftwood plank (#3a4466, #733e39): an iridescent hand-blown glass Klein bottle (Garrafa de Klein) looping smoothly inside itself, glowing softly with trapped cyan bioluminescent sea water (#2ce8f5, #0099db, #ffffff highlights), beside a detailed striped Pacific mussel and moon-snail shell from La Push (#ead4aa, #b86f50, #5a6988) and a tiny damp spruce sprig (#265c42). Warm subtle amber rim reflection, no blur.
```

- **`photo_3` — Bioluminescência em La Push**
```text
16-bit pixel art keepsake photograph, 16:10 aspect ratio, Endesga 32 palette, crisp pixel clusters. Scenic First Beach La Push snapshot with subtle 2008 Pacific Northwest cyan-teal atmospheric tone: dark jagged sea stacks in sea mist, dripping Sitka spruce silhouettes (#193c3e, #265c42), weathered wooden Treaty Line post in mid-ground, warm orange driftwood bonfire (#f77622, #feae34, #fee761) on dark wet slate pebbles, and luminous cyan Aliivibrio fischeri waves (#2ce8f5, #0099db, #ffffff) glowing along the tide line. Sharp pixel art, no text.
```

### 5.5 Tiles do Mapa (`16×16` em `src/overworld/tilemap.ts`)
- **Tile `5` — Pinheiros Nebulosos (*Misty Pines*, sólido):**
  `16x16 seamless top-down RPG pixel art tile, Endesga 32. Dense dark Pacific Northwest Sitka spruce canopy (#193c3e base, #265c42 mid-boughs, #3e8948 misty needle tips, #3e2731 trunk shadow) with cool mist pixel accents (#5a6988).`
- **Tile `6` — Praia de Ardósia Molhada (*Wet Slate Beach*, caminhável):**
  `16x16 seamless top-down RPG pixel art tile, Endesga 32. Damp La Push volcanic slate sand and smooth wet beach pebbles (#3a4466 base, #5a6988 wet sheen, #262b44 pebble shadows), subtle horizontal wave-wash texture.`
- **Tile `7` — Orla Escura / Acesa (*Dark Glowing Shore*, caminhável + estado reativo):**
  `16x16 seamless top-down RPG pixel art tile (2-state), Endesga 32. Dormant state: dark indigo-slate wet tide sand (#262b44 base, #181425 shadow). Activated bioluminescent state: swirling cyan #2ce8f5, #0099db, and #ffffff pixel foam arcs pulsing along the dark wet sand.`
