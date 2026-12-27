# Concept Art & Spec de Produção — Capítulo 5 (NOVO): Terra-média (Estrada de Valfenda & Condado)

**Projeto:** Quando o Mar Acende — 12 de Janeiro  
**Referência Canônica:** *O Senhor dos Anéis* (*A Sociedade do Anel* / *O Retorno do Rei*, J.R.R. Tolkien)  
**Paleta Obrigatória:** Endesga 32 (`assets-raw/palettes/endesga-32.json`)  
**Destino de Pipeline:** `assets-raw/generated/` → `scripts/build-assets.mjs` → `public/assets/` (`.webp` indexado `<= 256` cores, `imageSmoothingEnabled = false`)

---

## 1. Pesquisa de Lore Primária (Verificada)

| Elemento | Referência Canônica (Tolkien) | Detalhes Visuais Obrigatórios |
| :--- | :--- | :--- |
| **Gandalf, o Cinzento** | *The Fellowship of the Ring* — Cap. 1 (*A Long-Expected Party*) & Cap. 4 (*A Journey in the Dark*) | Chapéu alto pontudo de aba larga (cinza-azulado/ardósia `#5a6988`/`#3a4466`), manto cinzento longo, cachecol prateado (`#c0cbdc`), barba longa branca-prateada abaixo da cintura, botas pretas altas, cajado de madeira de freixo rústica com ponta de cristal âmbar/branco luminoso (`#fee761`/`#ffffff`). Fuma *Old Toby* da Quarta Sul soprando anéis de fumaça e cria fogos de artifício no 111º aniversário de Bilbo — culminando no grande **dragão de fogo verde e dourado**. |
| **Frodo Bolseiro** | *The Fellowship of the Ring* — Bolsão / Valfenda | Estatura de hobbit, cabelos castanho-escuros encaracolados, olhos expressivos atentos, colete terroso/verde-musgo e capa de viagem do Condado, adaga élfica *Ferroada* (*Sting*) com leve reflexo azul-ciano (`#2ce8f5`) na lâmina. |
| **Samwise Gamgee** | *The Fellowship of the Ring* & *The Two Towers* | Estatura robusta de hobbit, cachos loiro-areia (`#e4a672`/`#ead4aa`), colete de jardineiro em marrom-ferrugem, mochila de viagem recheada e **frigideira de ferro fundido** (`#3a4466`/`#5a6988`) presa à mochila. |
| **Aragorn (*Passolargo / Strider*)** | *The Fellowship of the Ring* — Bri (*The Prancing Pony*) & Topo do Vento (*Weathertop*) | Guardião Dúnadan de rosto marcado, barba rala, cabelos escuros na altura dos ombros, manto gasto em verde-pinho e marrom-couro. Carrega um ramo de ***athelas*** (folha-de-rei / *asëa aranion*): folhas longas, estreitas e verde-escuras com minúsculas flores branco-prateadas de aroma doce e curativo. |
| **Legolas** | *The Fellowship of the Ring* — Floresta das Trevas / Valfenda / Lothlórien | Príncipe elfo esguio, cabelos loiros longos e lisos com tranças finas nas têmporas, manto élfico verde-folha preso por broche prateado, arco longo de madeira e aljava nas costas. |
| **Gimli** | *The Fellowship of the Ring* — Moria / Sociedade | Anão largo e vigoroso, barba espessa ruivo-acobreada (`#be4a2f`/`#d77643`) com tranças duplas presas por anéis metálicos, elmo anão com abas/chifres ornamentais em aço e bronze, machado de batalha de lâmina larga. |
| **Condado, Valfenda, Lothlórien & Portas de Durin** | *Hobbiton Lane*, *Imladris*, *Caras Galadhon*, *West-gate of Moria* | Estrada sinuosa de terra batida e pedras arredondadas do Condado com colina verde e porta redonda ao fundo; arco de pedra esculpida élfico-anã inspirada nas **Portas de Durin** com filete luminoso *ithildin* em `#2ce8f5` trazendo a palavra ***"Mellon"*** (*Pedo mellon a minno*); árvores **Mallorn** de casca lisa cinza-prateada (`#c0cbdc`/`#8b9bb4`) e copa dourada persistente (`#fee761`/`#feae34`/`#f77622`); riacho prateado sob estrelas. |

---

## 2. Âncoras da Paleta Endesga 32

Use estritamente os hexes de `assets-raw/palettes/endesga-32.json`:

- **Contornos, sombras profundas e fundos de retrato/boss:** `#181425` (`bg`), `#262b44` (`panel`), `#3e2731` (`bark`)
- **Céu crepuscular & névoa das montanhas:** `#181425`, `#262b44`, `#3a4466`, `#5a6988`, `#8b9bb4`, `#c0cbdc`, `#68386c`
- **Pedra élfica/valfenda & aço anão:** `#3a4466`, `#5a6988`, `#8b9bb4`, `#c0cbdc`, `#ffffff`
- **Inscrição *Mellon* (*ithildin*), *Ferroada* (*Sting*) & riacho de Lothlórien:** `#124e89`, `#0099db`, `#2ce8f5`, `#ffffff`
- **Árvores Mallorn douradas & fogos de dragão:** `#f77622`, `#feae34`, `#fee761`, `#63c74d` (chama esmeralda do dragão), `#ffffff`
- **Capas da Sociedade & folhagem *athelas* / Condado:** `#193c3e`, `#265c42`, `#3e8948`, `#63c74d`
- **Barba do Gimli, couro hobbit & cajado:** `#733e39`, `#b86f50`, `#be4a2f`, `#d77643`, `#e4a672`, `#ead4aa`
- **Pele humana/hobbit/élfica (sombreamento em 3 tons):** `#e8b796`, `#c28569`, `#733e39` (Aragorn/Gimli levemente mais curtido: `#c28569` + `#b86f50`; Legolas/Frodo mais claro: `#ead4aa` + `#e8b796`)

---

## 3. Regras Anti-"AI Slop" & Higiene de Pipeline

1. **Pixel Art Genuíno (16-bit / GBA HD):** Todos os prompts exigem pixel grid nítido, contornos escuros `#181425` de 1 px, dither leve e sombreado em 3–4 tons — **proibido** look 3D plástico, pintura digital borrada, bloom excessivo ou proporções realistas misturadas.
2. **Um Personagem = Um Retrato (`64×64` `.webp`):** Nunca agrupar dois personagens em um retrato. Cada falante tem busto individual enquadrado do peito para cima sobre `#181425` sólido.
3. **Proteção de Chroma-Key (`#00FF00`) no Atlas Overworld:** Os mantos de Frodo, Aragorn e Legolas devem usar verdes escuros/musgo (`#193c3e`, `#265c42`, `#3e8948`), **jamais** verde-limão fluorescente, para que `removeExteriorBgFloodFill` (`g > 95 && g > r * 1.22 && g > b * 1.22`) em `scripts/build-assets.mjs` remova apenas o fundo `#00FF00` sem furar roupas.
4. **Continuidade com Nathália & Soren:** Em cenas com a protagonista, descrever exatamente: **Nathália** (jovem mulher de cabelo liso castanho-escuro repartido ao meio, blusa clara, calça jeans azul, bolsa tiracolo caramelo) e **Soren** (coruja-das-torres *Tyto alba* de rosto branco em forma de coração, plumagem ocre-dourada e elmo prata com detalhes dourados).
5. **Tom 12/01 sem termos proibidos:** Celebração de aniversário por amizade próxima; respeitar integralmente a lista de termos proibidos de `AGENTS.md` (§2).

---

## 4. Specs & Prompts Exatos (Nano Banana / `generate_image`)

### 4.1 Cutscene de Abertura — `cap_lotr_terra_media.png` (`3:2` → `480×320 .webp`)

- **Arquivo de entrada sugerido:** `assets-raw/generated/cap_lotr_terra_media.jpg` (ou `.png`)
- **Aspect Ratio:** `3:2`
- **Composição:** Plano aberto em três planos de profundidade (arco de pedra com inscrição *"Mellon"* em primeiro plano lateral, grupo acolhedor no caminho de pedras no centro, bosques dourados de Mallorn, riacho prateado e céu estrelado com fogo de dragão ao fundo).

**Prompt Nano Banana (`3:2`):**
> `16-bit GBA HD pixel art cutscene illustration, strict Endesga-32 color palette, crisp pixel clusters, dark #181425 outlines, no anti-aliasing blur, no 3D render. Twilight Middle-earth valley overlook combining a Hobbiton stone lane and Rivendell carved stone arch etched with faint glowing cyan #2ce8f5 Sindarin rune "Mellon" on the left cliff. Beyond the arch, towering golden Mallorn trees (#fee761, #feae34, #f77622) with smooth silver-grey bark (#c0cbdc) flank a silver-blue winding brook (#0099db, #2ce8f5, #ffffff) under a deep indigo twilight sky (#181425, #262b44) speckled with stars. On the cobblestone lane, Gandalf the Grey in a tall pointed wide-brimmed grey hat, silver scarf, and long white beard raises his rough wooden ash staff tipped with a bright amber-white crystal, launching a swirling emerald-green and gold firework dragon (#63c74d, #fee761, #f77622) bursting across the starry sky. Around him, the Fellowship warmly welcomes two guests: Frodo Baggins (dark curly hair, Shire brown-green cloak, faint blue Sting hilt glint), Samwise Gamgee (sandy curls, gardener pack, iron skillet strapped on back), Aragorn Strider (dark green-brown ranger cloak, light stubble, holding a sprig of green athelas with tiny silver-white flowers), Legolas (long blonde hair, Elven forest-green leaf cloak, wooden bow), and Gimli (braided auburn beard, winged dwarven helm, broad battle axe). Entering from the right foreground are Nathália (young Brazilian woman with long straight dark brown hair, cream sleeveless top, blue jeans, tan leather crossbody satchel, smiling warmly) and Soren (white heart-faced Barn Owl wearing a silver-and-gold winged helmet perched beside her). Warm friendship birthday atmosphere, rich 4-tone pixel shading.`

---

### 4.2 Retratos (`64×64 .webp` sobre `#181425`)

> **Configuração de folha recomendada:** Gerar como folha `4×2` (`1:1` ou `4:2` em grid limpo sem texto/bordas brancas, ou individualmente `1:1`) sobre fundo sólido `#181425` para corte idêntico ao `portraits_sheet_1.jpg`.

- **Style Wrapper comum para todos os retratos:**
  `16-bit HD pixel art character portrait bust, chest-up centered facing slightly three-quarters, solid flat #181425 deep plum-indigo background, strict Endesga-32 palette, crisp 1px #181425 pixel outline, rich 3-4 tone cel-pixel shading, expressive eyes, clean pixel grid, no text, no frame.`

1. **`gandalf_sabio`** (`1:1`)
   > `[Style Wrapper] Gandalf the Grey from Tolkien's Lord of the Rings: elderly wise wizard with warm twinkling dark eyes beneath bushy silver-grey eyebrows, tall pointed wide-brimmed slate-grey hat (#5a6988, #3a4466) casting gentle shadow over forehead, long flowing silver-white beard and mustache (#ffffff, #c0cbdc, #8b9bb4), grey cloak and silver scarf (#c0cbdc), subtle wisp of pale Old Toby pipe smoke (#c0cbdc) curling near his beard, calm knowing half-smile.`

2. **`gandalf_fogos`** *(opcional — expressão sorridente de fogos de artifício)* (`1:1`)
   > `[Style Wrapper] Gandalf the Grey laughing with joyful crinkled eyes and a warm broad smile under his tall pointed wide-brimmed grey hat (#5a6988), long silver-white beard lit by warm golden-amber and emerald firework highlights (#fee761, #feae34, #63c74d) reflecting on his hat brim and cheeks, festive twinkle in his eyes.`

3. **`frodo_bolseiro`** (`1:1`)
   > `[Style Wrapper] Frodo Baggins from Lord of the Rings: youthful earnest hobbit with thick curly dark brown hair (#3e2731, #733e39), bright clear eyes, warm skin (#ead4aa, #e8b796), earthy Shire brown-and-forest-green travel cloak (#265c42, #733e39) over a cream linen collar, small silver-cyan Sting hilt glint (#2ce8f5) peeking cleanly near his lower shoulder, gentle hopeful smile.`

4. **`sam_leal`** (`1:1`)
   > `[Style Wrapper] Samwise Gamgee from Lord of the Rings: loyal kind-hearted hobbit with messy sandy-blonde curls (#e4a672, #ead4aa, #b86f50), rosy warm cheeks (#f6757a subtle tint on #e8b796), cheerful honest smile, russet-brown gardener waistcoat and green-umber cloak, leather pack strap and the dark iron handle of a cast-iron skillet (#3a4466, #5a6988) visible behind his shoulder.`

5. **`aragorn_passolargo`** (`1:1`)
   > `[Style Wrapper] Aragorn Strider from Lord of the Rings: rugged noble Dúnadan ranger with shoulder-length dark windswept hair (#3e2731, #181425), light weathered stubble, steady protective eyes, weathered dark forest-green and leather-brown ranger cloak (#193c3e, #265c42, #733e39), holding up a delicate sprig of dark green athelas kingsfoil leaves topped with tiny silver-white blossoms (#63c74d, #ffffff) near chest level.`

6. **`legolas_elfo`** (`1:1`)
   > `[Style Wrapper] Legolas of Mirkwood from Lord of the Rings: graceful Woodland Elf archer with long straight pale-blonde hair (#fee761, #ead4aa) and two fine side braids framing pointed elven ears, calm sharp ice-blue eyes (#0099db), forest-green elven tunic and cloak (#265c42, #3e8948) fastened with a silver leaf brooch (#c0cbdc), curved wooden longbow tip peeking behind his shoulder.`

7. **`gimli_anao`** (`1:1`)
   > `[Style Wrapper] Gimli son of Glóin from Lord of the Rings: stout proud Dwarf warrior with thick braided auburn-copper beard (#be4a2f, #d77643, #733e39) bound in bronze rings (#feae34), hearty confident grin, steel-and-brass winged/horned dwarven helmet (#8b9bb4, #c0cbdc, #feae34) over dark chainmail collar, top edge of broad steel battle-axe blade behind shoulder.`

---

### 4.3 Sprites Overworld (`40×52` chibi em fundo `#00FF00` para `characters_atlas.webp`)

> **Layout de geração recomendado:** Folha `3×2` (6 células: linha 1 = `gandalf_idle`, `frodo_idle`, `sam_idle`; linha 2 = `aragorn_idle`, `legolas_idle`, `gimli_idle`) em fundo **chroma `#00FF00` sólido uniforme**, exatamente no estilo chibi `40×52` de `overworld_sprites_1.jpg`. **Importante:** usar apenas verdes escuros/musgo (`#193c3e`, `#265c42`, `#3e8948`) nos trajes, nunca verde-limão.

**Prompt Nano Banana (Sheet `3×2` Chibi Overworld):**
> `2D top-down RPG chibi character sprite sheet arranged in a clean 3 columns by 2 rows grid on a pure solid flat neon chroma-green #00FF00 background with zero drop shadows on the ground and zero grid lines. 16-bit pixel art style matching SNES/GBA RPG overworld sprites, 2.5-head chibi proportions, crisp dark #181425 1px outlines, 3-tone shading, facing front-down idle pose. All cloaks use deep pine green (#193c3e, #265c42) and never bright lime green. Top row left to right: (1) Gandalf the Grey with tall pointed slate-grey hat, long white beard, grey robe, silver scarf, holding wooden staff with glowing amber #fee761 crystal tip; (2) Frodo Baggins compact hobbit with dark brown curls, earthy brown-and-pine-green cloak, bare hobbit feet or worn boots, holding small silver sword Sting with tiny #2ce8f5 glint; (3) Samwise Gamgee compact hobbit with sandy-blonde curls, russet gardener vest, backpack with dark grey #3a4466 iron skillet strapped to side. Bottom row left to right: (4) Aragorn Strider tall ranger with dark shoulder-length hair, dark pine-green hooded ranger cloak, holding green athelas sprig with white flower; (5) Legolas slender tall elf with long pale-blonde hair, deep forest-green cloak, quiver and wooden bow across back; (6) Gimli stout broad dwarf with winged steel-and-bronze helm, thick braided auburn #be4a2f beard, holding broad steel battle axe.`

---

### 4.4 Boss Sprite — `boss_lotr_council` (`128×128 .webp` sobre `#181425`)

- **Arquivo de entrada sugerido:** `assets-raw/generated/boss_lotr_council.jpg` (`1:1` → `128×128 .webp`, `binaryAlpha: true` com `floodBg` em `#181425` idêntico a `bosses_grid.jpg`)
- **Uso:** Encontro não-violento em `BattleScene` (estilo Undertale: *ACT / ITEM / MERCY*, sintonia por humor, lore e fogos de aniversário).

**Prompt Nano Banana (`1:1`):**
> `16-bit pixel art RPG boss sprite centered with generous margin on a pure solid flat #181425 dark indigo background, strict Endesga-32 color palette, crisp 1px #181425 outer silhouette outline, no ground floor, no rectangular box. Gandalf the Grey standing in a dynamic welcoming wizard pose, wearing his tall pointed wide-brimmed grey hat, billowing slate-grey cloak, silver scarf, and flowing white beard, raising his gnarled wooden staff high to channel a glowing amber-white crystal rune (#fee761, #ffffff, #2ce8f5). Swirling around his staff tip are vivid pixel-art emerald-green and gold dragon-firework sparks (#63c74d, #feae34, #fee761, #f77622) forming a tiny spectral firework dragon arc alongside two delicate pale-silver Old Toby smoke rings (#c0cbdc, #8b9bb4). Clean edges isolated cleanly against #181425.`

---

### 4.5 Lembranças / Keepsakes (`320×200 .webp`, proporção `16:10` / `3:2`)

1. **`gift_7` — Ramo de Athelas & Fogo de Dragão**
   > `16-bit HD pixel art still-life keepsake illustration, strict Endesga-32 palette, crisp pixel outlines, warm painterly pixel shading, 16:10 horizontal framing matching a cozy collector card. Resting on a weathered dark oak table (#3e2731, #733e39) lit by twilight starlight and warm amber lantern glow: on the left, a fresh sprig of Aragorn's athelas (kingsfoil) with long slender deep-green leaves (#265c42, #3e8948, #63c74d) and tiny luminous silver-white blossoms (#ffffff, #c0cbdc) tied with hemp twine; on the right, a handcrafted emerald-and-gold Bilbo-birthday dragon firework rocket (#63c74d, #feae34, #fee761, #be4a2f) with subtle golden fuse sparks, beside a wooden Shire briar pipe emitting one small curling pale smoke ring (#c0cbdc). No text.`

2. **`photo_7` — Sociedade na Terra-média**
   > `16-bit HD pixel art memory photograph illustration, strict Endesga-32 palette, crisp pixel details, 16:10 horizontal landscape framing. A warm twilight scene in a Middle-earth Shire-and-Rivendell borderland: a lush green hobbit hill with a round wooden door in the left background, golden Mallorn trees (#fee761, #feae34) with silver trunks, a carved stone arch glowing faintly with cyan #2ce8f5 "Mellon" rune light, and a sparkling silver brook (#0099db, #2ce8f5). On the stone path, Gandalf launches a bright green-and-gold firework dragon into the starry #181425 indigo sky while Frodo, Sam, Aragorn (holding athelas), Legolas, and Gimli gather smiling alongside Nathália (long straight dark brown hair, tan crossbody bag) and Soren (white Barn Owl in silver-gold winged helmet) waving toward the camera. Warm camaraderie, no text, no polaroid border.`

---

### 4.6 Tileset Procedural & Pixel Art (`16×16` px em Endesga 32)

Especificação compatível com `renderTilemap()` em `src/overworld/tilemap.ts` (ou atlas `16×16` pré-renderizado):

| Tile | Colisão | Paleta Endesga 32 | Padrão Visual `16×16` |
| :--- | :--- | :--- | :--- |
| **Grama da Terra-média (Condado / Estrada)** | Caminhável | `#3e8948` (base), `#265c42` (tufos sombra), `#63c74d` (hastes luz), `#fee761` + `#ffffff` (margaridas esparsas) | Base verde viva com tufos alternados em 2×2/3×2 px e micro-flores douradas/brancas a cada 6–7 tiles para evitar repetição em grade. |
| **Pedra Élfica / Condado (*Cobblestone*)** | Caminhável | `#3a4466` (rejunte), `#5a6988` (pedra média), `#8b9bb4` (borda iluminada), `#c0cbdc` (quinas), `#265c42` (musgo nos cantos) | Lajes assimétricas arredondadas (estilo Condado) com borda superior clara `#8b9bb4`/`#c0cbdc` de 1 px e tufos de musgo verde nos interstícios. |
| **Árvore Mallorn Dourada** | Sólido | `#c0cbdc` + `#8b9bb4` + `#5a6988` (tronco prata liso), `#f77622` (sombra copa), `#feae34` (meio-tom), `#fee761` (luz), `#ffffff` (brilho folha) | Tronco esguio cinza-prateado de 4 px sem nós escuros, sustentando copa arredondada em 3 camadas douradas com dithering de folhas caídas na base. |
| **Penhasco Enevoado & Arco *"Mellon"*** | Sólido | `#181425` (fendas), `#262b44` / `#3a4466` / `#5a6988` (rocha), `#c0cbdc` (névoa topo), `#2ce8f5` + `#ffffff` (runas *ithildin* na variante arco) | Rocha estratificada em degraus de 16 px; variante especial de portal traz colunas entalhadas com filete `#2ce8f5` e estrela élfica brilhante ao centro. |
| **Riacho de Lothlórien** | Sólido (ou vau em ponte) | `#124e89` (leito fundo), `#0099db` (correnteza), `#2ce8f5` (reflexo animado), `#ffffff` (faísca de estrela), `#8b9bb4` (seixos na margem) | 4 frames animados (`timeMs / 340 % 4`) deslizando faixas de `#2ce8f5` e pontos `#ffffff` sobre base `#124e89`/`#0099db`, evocando luz estelar sobre água fria. |
