# Concept Art & Nano Banana Specs — Capítulo 2: Penhasco de Ga'Hoole

> **Escopo:** Direção de arte, pesquisa de lore primária e especificações exatas de prompts pixel-art para a Zona 2 (`zona2_penhasco_gahoole` — *Penhasco de Ga'Hoole*).
> **Alinhamento de Pipeline:** `assets-raw/palettes/endesga-32.json`, `scripts/build-assets.mjs` e `src/overworld/tilemap.ts`.

---

## 1. Notas de Lore Primária (*Guardians of Ga'Hoole*, Kathryn Lasky)

1. **Ezylryb / Lyze de Kiel (*Megascops trichopsis* — Whiskered Screech Owl)**
   - **Biologia:** Coruja pequena e atarracada (15–20 cm), plumagem mesclada de marrom-ferrugem, cinza e creme com barramento marcado no peito, além de **cerdas rictais longas ("bigodes")** em torno do bico amarelo-chifre.
   - **Traços canônicos:** Antigo guerreiro da Guerra das Garras de Gelo (*War of the Ice Claws*). Possui **cicatriz visível sobre o olho esquerdo** (olho esquerdo danificado/semicerrado; o direito amarelo/esverdeado brilha atento), **uma garra faltando** (arrancada à mordida por ele mesmo após ferimento grave em combate) e **penas notoriamente despenteadas/em muda**, jamais lisas ou arrumadas.
   - **Papel:** *Ryb* (mestre) de Interpretação Climática (*Weather Interpretation*) e *Colliering* na Grande Árvore de Ga'Hoole; prega que o voo em tempestade nasce da *gizzuition* ("confiar na moela").

2. **Twilight (*Strix nebulosa* — Great Gray Owl)**
   - **Biologia:** A maior coruja do grupo em comprimento e aparência imponente, com cabeça **totalmente arredondada e SEM penachos de orelha**. Possui um **disco facial cinza-prateado colossal** marcado por **anéis concêntricos escuros**, olhos **amarelo-ouro brilhantes** emoldurados por sobrancelhas escuras, e a distinta **mancha branca em "gravata-borboleta" (*bow tie*) com barra preta** sob o bico.
   - **Traços canônicos:** Membro do Bando de Soren, autoproclamado poeta-guerreiro e bardo. Carrega um **alaúde pequeno de 4 cordas** (entalhado em madeira/chifre) **firmemente empunhado pelas garras (*talons*) ou preso por alça de couro**.
   - **Piada canônica (2003 vs 2008):** Introduzido em *The Journey* (**2003**), cinco anos antes do filme/saga *Crepúsculo/Twilight* (2008). Visual 100% coruja bardo medieval/naturalista — zero brilho vampírico.

3. **Soren (*Tyto alba* — Barn Owl)**
   - Disco facial branco em formato de **coração**, plumagem dourado-areia e branca, usando **elmo metálico de Guardião** (estilo *mu-metal*/prata escovada) que protege o topo da cabeça sem esconder os olhos escuros.

4. **Penhasco & Mar de Hoolemere**
   - Rocha costeira escura esculpida por ventania constante, trilhas de terra batida entre tufos de capim inclinado pelo vento, pinheiros costeiros arqueados (*storm-swept pines*) e o Mar de Hoolemere espumando lá embaixo sob céu de crepúsculo.

---

## 2. Âncoras da Paleta Endesga 32

Todas as peças devem usar exclusivamente cores de `assets-raw/palettes/endesga-32.json`:

| Elemento Visual | Hexes Endesga 32 | Uso no Pixel Art |
| :--- | :--- | :--- |
| **Outline & Backdrop Boss** | `#181425` | Contorno crisp 1px em clusters; fundo sólido silhouette-safe de `boss_twilight_owl` |
| **Céu Crepúsculo & Neblina** | `#262b44`, `#3a4466`, `#5a6988`, `#8b9bb4`, `#c0cbdc` | Degradê em bandas pixeladas no céu, penhasco de pedra e anéis do rosto de Twilight |
| **Plumagem Ezylryb & Madeira** | `#3e2731`, `#733e39`, `#b86f50`, `#e4a672`, `#ead4aa` | Penas desgrenhadas marrom-ferrugem, corpo do alaúde, terra da trilha e disco de Soren |
| **Olhos, Bico & Fita Dourada** | `#f77622`, `#feae34`, `#fee761`, `#ffffff` | Olhos amarelo-ouro de Ezylryb/Twilight, luz poente na linha do horizonte, reflexos metálicos |
| **Pinheiros & Grama ao Vento** | `#193c3e`, `#265c42`, `#3e8948`, `#63c74d` | Pinheiros retorcidos pela brisa salina e moitas inclinadas |
| **Mar de Hoolemere & Vento** | `#124e89`, `#0099db`, `#2ce8f5` | Ondas profundas lá embaixo e filetes de vento/corrente térmica |
| **Pele & Acentos Quentes** | `#e8b796`, `#c28569`, `#be4a2f`, `#d77643`, `#a22633` | Rosto/mãos de Nathália, detalhes em couro e cicatriz de Ezylryb |

---

## 3. Regras Anti-"AI Slop" (Checklist de Validação)

- **Regra do Alaúde Preso (Twilight):** O alaúde **nunca** pode flutuar na frente da coruja. As garras (*talons*) de uma ou ambas as patas devem envolver explicitamente o braço e o bojo do alaúde (com cravelhas e 4 cordas pixeladas visíveis), complementado por tira de couro marrom `#733e39` passando pelo ombro/asa.
- **Zero Penas Airbrush / Borradas:** Nenhuma pintura digital suave, sem *soft brush*, sem *anti-aliasing* difuso. Cada tufo de pena é um **cluster de pixels recortado** com sombra `#3e2731`/`#262b44`, meio-tom e luz em degrau claro.
- **Assimetria Obrigatória em Ezylryb:** Olho **esquerdo** cicatrizado/semicerrado com risco escuro `#3e2731`/`#181425`; penas laterais e da coroa apontando em ângulos irregulares; pé no poleiro exibindo falta de um dedo/garra.
- **Fidelidade Ornitológica de Twilight:** Disco facial enorme e redondo com **anéis concêntricos alternados** (`#c0cbdc` / `#5a6988` / `#3a4466`), **sem** orelhas pontudas (*no ear tufts*), e gravata-borboleta branca `#ffffff` + `#181425` no pescoço.
- **Fundo Limpo para Recorte:** `boss_twilight_owl` usa fundo **chapado `#181425`** sem vinheta nem fumaça tocando as bordas para o *flood-fill* automático preservar 100% da plumagem cinza-escura.

---

## 4. Especificações Exatas de Prompt — Nano Banana Pixel Art

### 4.1 Cutscene: `cap2_penhasco_gahoole.png`
- **Destino:** `assets-raw/generated/cap2_penhasco_gahoole.jpg` → `public/assets/cutscenes/cap2_penhasco_gahoole.webp` (`480×320`, razão `3:2`)
- **Composição:** Câmera lateral-diagonal 16-bit/GBA sobre o cume do penhasco no crepúsculo. À esquerda, Nathália (jaqueta leve esvoaçando, cabelo liso castanho-escuro soprado pelo vento) e o pequeno Soren (coruja-das-torres branca/dourada com elmo metálico prata de Guardião empoleirado ao lado dela). À direita, empoleirados em um galho retorcido de pinheiro costeiro sobre o abismo do Mar de Hoolemere, estão o pequeno e desgrenhado Ezylryb (olho esquerdo cicatrizado/fechado, bigodes rictais longos, plumagem marrom-ferrugem toda arrepiada, uma garra faltando visível no galho) e o imponente corujão cinza Twilight (cabeça redonda sem penachos, disco facial gigante em anéis concêntricos, gravata-borboleta branca, segurando firmemente um alaúde de madeira de 4 cordas com suas garras). Ao fundo, penhasco escuro, pinheiros inclinados pelo vento e ondas azul-profundo `#124e89` com brilho crepuscular `#feae34`.
- **Prompt Nano Banana:**
  > `Authentic 16-bit GBA pixel art cutscene illustration, 3:2 landscape (480x320 native pixel feel), strict Endesga 32 color palette, crisp #181425 pixel outlines, zero airbrushing, zero smooth gradients, stepped 3-tone shading. Scene: a windswept coastal sea cliff at twilight dusk overlooking deep dark-blue ocean waves (#124e89, #0099db) and wind-bent coastal pine trees (#193c3e, #265c42). On the left rocky cliff ledge: Nathalia (young Brazilian woman with straight dark-brown hair blowing in the wind, smart expressive eyes, cozy field jacket) standing beside Soren (small Barn Owl with heart-shaped white face and brushed silver Guardian helmet perched by her side). On the right gnarled cliff pine branch: Ezylryb (tiny Whiskered Screech Owl with heavily ruffled asymmetric brown-russet feathers, prominent whisker bristles around bill, scarred closed left eye, bright amber right eye, and visibly missing one talon on the branch) alongside Twilight (giant Great Gray Owl with completely round tuftless head, massive silver-gray concentric-ring facial disc, bright yellow eyes, white-and-black bow-tie throat patch, securely gripping a 4-string wooden lute firmly inside both talons with a leather strap). Sky in stepped pixel bands of deep twilight indigo (#262b44, #3a4466) and warm amber sunset glow (#f77622, #feae34). Crisp pixel clusters, hand-crafted RPG cutscene quality.`

---

### 4.2 Retrato: `ezylryb_sabio`
- **Destino:** Slot em `portraits_sheet_1.jpg` → `public/assets/portraits/ezylryb_sabio.webp` (`64×64` `.webp`)
- **Specs:** Busto/cabeça close-up olhando 3/4 para a esquerda/frente. Espécie *Megascops trichopsis*: rosto compacto, cerdas rictais compridas em leque ao redor do bico curvo `#ead4aa`, **olho esquerdo fechado por cicatriz diagonal** (`#3e2731` / `#181425`), olho direito amarelo-âmbar penetrante (`#feae34` / `#fee761`), coroa e bochechas com tufos assimétricos desalinhados em `#733e39`, `#b86f50`, `#e4a672`, `#8b9bb4`. Fundo de retrato neutro escuro `#262b44` com borda `#181425`.
- **Prompt Nano Banana:**
  > `64x64 native 16-bit RPG character portrait of Ezylryb (Whiskered Screech Owl, Megascops trichopsis), strict Endesga 32 palette, crisp #181425 1px pixel clusters, no smooth feather blending. Close-up head-and-shoulders on flat #262b44 dark slate background. Heavily ruffled, asymmetric weathered russet-brown and gray plumage (#3e2731, #733e39, #b86f50, #e4a672, #8b9bb4) with sticking-out molting feather tufts. Distinct long whisker-like rictal bristles flaring around a horn-yellow beak (#ead4aa). Scarred, permanently closed left eye with a clear diagonal battle scar; fierce wise amber-gold right eye (#feae34, #fee761) gleaming under a shaggy brow. Grumpy yet warm mentor expression.`

---

### 4.3 Retrato: `twilight_bardo`
- **Destino:** Slot em `portraits_sheet_2.jpg` → `public/assets/portraits/twilight_bardo.webp` (`64×64` `.webp`)
- **Specs:** Cabeça e topo do peito do Great Gray Owl (*Strix nebulosa*). **Zero penachos de orelha** — contorno cranial perfeitamente abaulado/redondo. Disco facial enorme cinza-prateado (`#c0cbdc`, `#8b9bb4`) dividido por **anéis concêntricos finos** (`#5a6988`, `#3a4466`), dois olhos pequenos amarelo-vivo (`#fee761`, `#feae34`) com sobrancelhas em "V" orgulhoso/teatral, bico `#feae34`, **gravata-borboleta branca `#ffffff` com centro `#181425`** na garganta e ponta superior do braço do alaúde encostada ao ombro com correia de couro `#733e39` visível.
- **Prompt Nano Banana:**
  > `64x64 native 16-bit RPG character portrait of Twilight the Bard (Great Gray Owl, Strix nebulosa), strict Endesga 32 palette, crisp #181425 pixel clusters, no ear tufts (completely rounded dome head), no airbrushing. Close-up on flat #262b44 dark slate background. Massive circular silver-gray facial disc (#c0cbdc, #8b9bb4) detailed with crisp concentric dark-slate rings (#5a6988, #3a4466), piercing bright yellow eyes (#fee761, #feae34) with proud poetic brow ridge, yellow beak, crisp white-and-black bow-tie throat marking (#ffffff, #181425), and wooden lute neck with leather strap visible against his shoulder. Bombastic poet-warrior expression.`

---

### 4.4 Sprite Boss: `boss_twilight_owl`
- **Destino:** Slot top-left em `bosses_grid.jpg` → `public/assets/sprites/boss_twilight_owl.webp` (`128×128`, alfa binário recortado por flood-fill em `#181425`)
- **Specs:** Corpo inteiro em pose de duelo musical sobre fundo **100% sólido `#181425`** (sem estrelas, neblina ou aura encostando nas bordas). Asas largas semiabertas em padrão cinza-ardósia (`#8b9bb4`, `#5a6988`, `#3a4466`), cabeça redonda sem penachos com disco facial concêntrico e gravata-borboleta branca, e **ambas as patas com garras fechadas segurando firmemente um alaúde de madeira de 4 cordas** (`#b86f50`, `#733e39`, `#ead4aa`) em diagonal tocável, com tira de couro presa ao ombro.
- **Prompt Nano Banana:**
  > `128x128 pixel art RPG battle boss sprite of Twilight the Great Gray Owl Bard (Strix nebulosa), centered full-body front-3/4 pose on a completely solid flat #181425 dark purple-black background (zero background gradients, zero particles touching edges). Strict Endesga 32 palette, crisp stepped pixel clusters, clean #181425 outer outline. Huge round tuftless head, massive concentric-ring silver-gray facial disc (#c0cbdc, #8b9bb4, #5a6988, #3a4466), fierce glowing yellow eyes (#fee761), white-and-black bow-tie throat patch. Broad barred gray wings half-spread in a dramatic bardic battle stance. Both owl feet and sharp dark talons are firmly clasping and gripping a 4-stringed carved wooden lute (#733e39, #b86f50, #ead4aa) supported by a leather shoulder strap—NO floating instrument. High-contrast Undertale/GBA boss readability.`

---

### 4.5 Keepsakes (`320×200`)

#### `gift_2` — Bússola de Moela & Pena Prateada (*Fita Dourada*)
- **Destino:** Slot `(1, 0)` em `keepsakes_gifts_grid.jpg` → `public/assets/keepsakes/gift_2.webp` (`320×200`)
- **Nota de integração:** No roteiro (`main.ink`), o Presente #2 vem embalado com **Fita Dourada** e bilhete do Ezylryb sobre confiar na moela ao lado de Soren. A peça central do card ilustrado é a **Bússola de Moela em latão envelhecido** (mostrador rosa-dos-ventos com estrela-guia ciano/âmbar apontando para o Grande Carvalho) repousando ao lado de uma **Pena Prateada** de Guardião e um **laço/fita dourada** (`#feae34`, `#fee761`) com mini-pergaminho dobrado sobre madeira escura de mesa (`#3e2731`).
- **Prompt Nano Banana:**
  > `16-bit pixel art keepsake item card illustration (320x200 landscape, 16:10), strict Endesga 32 palette, crisp #181425 outlines and stepped shading, zero smooth gradients. Top-down three-quarter tabletop close-up on dark weathered wood (#3e2731, #733e39): an antique brass "Gizzard Compass" (open round pocket compass in #feae34, #fee761, #b86f50 with a glowing cyan-and-gold wind rose needle #2ce8f5 pointing north toward a tiny etched owl-tree emblem) resting beside a crisp silver-white Guardian owl feather (#ffffff, #c0cbdc, #8b9bb4), a neatly tied golden gift ribbon (#feae34, #fee761), and a small folded parchment note with a charcoal doodle of an owl helmet. Warm lantern rim light, cozy collectible artifact feel.`

#### `photo_2` — Voo com Soren e Ezylryb (*Álbum da Lagartixa Filmes*)
- **Destino:** Slot `(1, 0)` em `keepsakes_photos_grid.jpg` → `public/assets/keepsakes/photo_2.webp` (`320×200`)
- **Specs:** Fotografia em moldura Polaroid/retro dentro da cena pixel art (`#ead4aa` / `#ffffff`), capturando o voo rasante sobre o penhasco no crepúsculo: Soren (com elmo de prata e asas abertas de coruja-das-torres) e Ezylryb (pequena coruja-gritadeira desgrenhada e caolha voando de lado com bravura) cavalgando uma corrente térmica ciano (`#2ce8f5`) acima das ondas escuras do Mar de Hoolemere, com Nathália ao fundo na borda do penhasco observando maravilhada.
- **Prompt Nano Banana:**
  > `16-bit pixel art collectible photograph card (320x200 landscape), framed subtly inside a crisp warm ivory Polaroid border (#ead4aa, #181425 shadow), strict Endesga 32 palette, crisp pixel clusters. Action snapshot high above the sea cliff at twilight dusk: Soren (Barn Owl wearing brushed silver Guardian helmet, wings swept wide) soaring alongside Ezylryb (tiny ruffled brown-russet Whiskered Screech Owl with scarred left eye, fiercely riding an updraft), gliding through crisp cyan-white wind ribbons (#2ce8f5, #c0cbdc) above deep-blue ocean waves (#124e89) and storm-bent cliff pines (#193c3e, #265c42). In the lower cliff edge distance, Nathalia waves upward with a thrilled smile. Warm amber sunset horizon (#f77622, #feae34).`

---

### 4.6 Tileset Overworld: Penhasco, Terra Batida & Grama de Vento (`16×16`)
- **Alinhamento com `src/overworld/tilemap.ts`:** IDs usados em `zona2_penhasco_gahoole.json` (`28×36` tiles de `16×16 px`). Todos os tiles devem ser **modulares sem costura (*seamless*)**, com textura pixelada de 3–4 tons em Endesga 32 (substituindo retângulos simples por clusters orgânicos):
  - **Tile `11` — Rocha de Penhasco / Paredão (`SOLID`):** Basalto costeiro fraturado em camadas horizontais e fendas diagonais (`#181425` sombra de fenda, `#262b44` base escura, `#3a4466` face principal, `#5a6988` quinas expostas ao luar, `#8b9bb4` highlights de 1–2 px no topo das arestas).
  - **Tile `12` — Trilha de Terra Batida (`walkable`):** Chão erodido pelo vento no alto do penhasco (`#3e2731` sulcos profundos, `#733e39` terra base, `#b86f50` placas secas pisoteadas, `#e4a672` grãos de cascalho solto de `1×1` e `2×1 px` espalhados sem grade repetitiva).
  - **Tile `1` — Grama de Vento Costeira (`walkable`):** Tufo de capim dobrado consistentemente para a **direita** (simulando brisa atlântica constante) em `#193c3e` sombra na raiz, `#265c42` base, `#3e8948` lâminas inclinadas, `#63c74d` pontas iluminadas, com raras florzinhas minúsculas `#fee761`/`#ffffff` de 2 px.
  - **Tile `5` — Pinheiro Costeiro Torto (`SOLID`):** Tronco inclinado `#3e2731`/`#733e39` com agulhas assimétricas puxadas para leste pelo vento em `#193c3e`, `#265c42`, `#3e8948`.
  - **Tile `4` — Mar de Hoolemere na Beira Norte (`SOLID`):** Água profunda `#124e89` com cristas animadas em 4 quadros (`#0099db`, `#c0cbdc`) batendo contra a base do penhasco.
- **Prompt Nano Banana (Folha de Tiles `16×16`):**
  > `Top-down 16-bit SNES/GBA RPG tileset grid (16x16px modular tiles, 4x scale preview with crisp nearest-neighbor edges), strict Endesga 32 palette, zero blurry filtering, #181425 pixel shadows. Tiles for a windy coastal owl cliff: (1) fractured dark slate cliff rock wall and cliffside edge tiles (#181425, #262b44, #3a4466, #5a6988, #8b9bb4) with crisp 3-tone stepped stone cracks; (2) windswept packed dirt trail tiles (#3e2731, #733e39, #b86f50, #e4a672) with organic pebbles and subtle transition edges; (3) coastal wind-bent grass tufts leaning eastward (#193c3e, #265c42, #3e8948, #63c74d) with tiny #fee761 wildflowers; (4) gnarled storm-swept pine canopy and deep sea foam edge (#124e89, #0099db). Seamless tiling, zero flat solid squares.`
