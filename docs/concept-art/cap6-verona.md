# Concept Art & Lore Bible — Capítulo 6: Pátio & Sacada de Verona (*Romeu e Julieta*)

> **Mapeamento no Projeto:** Narrativamente **Capítulo 6 — Pátio & Sacada de Verona** (*Quando o Mar Acende — 12 de Janeiro*); mapeado no runtime em `zona5` (`content/maps/zona5_verona.json`), cutscene `cap5_verona_sacada`, boss `verona_tragedy` (`boss_verona_tragedy`), presente `gift_5` e foto `photo_5`.

---

## 1. Pesquisa de Lore Primária & Referências Arquitetônicas

### 1.1 Casa di Giulietta (Via Cappello, Verona)
- **Estrutura Medieval & Tijolo Terracota:** Casa-torre gótica do século XIV (historicamente da família *Dal Cappello*), com fachada interna voltada para um pátio fechado de **paredes altas de tijolo terracota envelhecido** e calçamento de pedra polida.
- **Sacada Gótica em Mármore/Calcário:** Montada nos anos 1930 pelo restaurador Antonio Avena usando uma placa de sarcófago e cantaria do século XIV do Museu de Castelvecchio. Possui **mísulas baixas esculpidas em pedra clara**, balaustrada com arcos ogivais/rendilhados e relevos góticos salientes sobre o pátio.
- **Elementos Cênicos Canônicos:**
  - **Janelas Góticas Trilobadas (*Trefoil*):** Arcos apontados com três lóbulos emoldurando a abertura atrás da sacada.
  - **Arco de Entrada & Muro de Bilhetes:** Passagem de tijolo coberta de pequenos recados de papel e **hera verde-escura** subindo pelas juntas da parede.
  - **Lampiões Pendentes de Latão/Ferro:** Iluminação noturna âmbar-quente que banha o tijolo vermelho, o calcário claro e o pátio Belle Époque.

### 1.2 *Romeu e Julieta* — Ato II, Cena 2 & Personagens
- **Ato II, Cena 2 (A Cena da Sacada):**
  - **Romeu** começa jurando dramaticamente pela lua (*"Lady, by yonder blessèd moon I vow, / That tips with silver all these fruit-tree tops—"*).
  - **Julieta** corta o excesso teatral na hora:
    > *"O, swear not by the moon, th' inconstant moon,*  
    > *That monthly changes in her circled orb,*  
    > *Lest that thy love prove likewise variable."*
  - **Adaptação para o Jogo:** No aniversário de **12 de Janeiro (`12/01`)** de **Nathália**, Julieta usa exatamente essa lucidez afiada para impedir Romeu de arrastar a festa para uma tragédia do Ato V — transformando a cena em comédia cúmplice com confete dourado.
- **Julieta (`julieta_afiada`):** Vestido renascentista italiano em **veludo carmesim e brocado dourado** (inspirado nos cortes Quattrocento/Zeffirelli: corpete ajustado com amarração frontal, mangas bufantes/fendidas revelando chemise creme, cabelos castanhos presos com fita dourada). Postura inclinada sobre o parapeito, sobrancelha erguida e gesto firme de corte.
- **Romeu Montéquio (`romeu_teatral`):** **Gibão (*doublet*) em veludo azul-cobalto** com mangas fendidas mostrando camisa de linho branco/marfim, calções renascentistas e pose grandiosa com mão no peito e braço estendido para a lua.
- **Mercúcio (`mercuccio_sagaz`):** Companheiro cínico e espirituoso de Romeu (monólogo da **Rainha Mab** no Ato I, Cena 4). Traje assimétrico em **ameixa/veludo**, **chapéu renascentista com pluma dourada/rosa**, **florete (*rapier*)** embainhado no quadril, sorriso malicioso de canto de boca enquanto assiste ao espetáculo.
- **Nathália & A Escada de 3 Degraus:** Nathália (cabelo liso castanho-escuro, roupa casual de viagem/jaqueta) encosta uma **escada simples de madeira de 3 degraus** contra a parede de hera logo abaixo da sacada, cancelando toda a tragédia shakespeariana por mera logística prática.

---

## 2. Âncoras de Paleta — Endesga 32 (`assets-raw/palettes/endesga-32.json`)

Toda a arte de Verona deve usar **exclusivamente** os 32 tons da paleta Endesga 32 (sem cores fora da lista):

| Elemento / Superfície | Sombra Profunda / Contorno | Meio-Tom Principal | Luz / Destaque | Hexcodes Endesga-32 |
| :--- | :--- | :--- | :--- | :--- |
| **Céu Noturno & Contorno** | `#181425` | `#262b44` | `#3a4466` (brilho lua `#c0cbdc` / `#ffffff`) | `#181425`, `#262b44`, `#3a4466`, `#c0cbdc`, `#ffffff` |
| **Paredes Terracota de Verona** | `#3e2731` / `#733e39` | `#be4a2f` | `#d77643` / `#e4a672` | `#3e2731`, `#733e39`, `#be4a2f`, `#d77643`, `#e4a672` |
| **Sacada Gótica Calcário/Mármore** | `#3a4466` / `#5a6988` | `#8b9bb4` | `#c0cbdc` / `#ead4aa` / `#ffffff` | `#3a4466`, `#5a6988`, `#8b9bb4`, `#c0cbdc`, `#ead4aa`, `#ffffff` |
| **Hera Trepadeira** | `#193c3e` | `#265c42` / `#3e8948` | `#63c74d` | `#193c3e`, `#265c42`, `#3e8948`, `#63c74d` |
| **Lampiões de Latão & Confete** | `#733e39` | `#f77622` / `#feae34` | `#fee761` / `#ffffff` | `#733e39`, `#f77622`, `#feae34`, `#fee761`, `#ffffff` |
| **Pátio Veludo-Ouro Belle Époque** | `#262b44` / `#3e2731` | `#68386c` | `#b55088` / `#feae34` | `#262b44`, `#3e2731`, `#68386c`, `#b55088`, `#feae34` |
| **Julieta (Carmesim & Ouro)** | `#3e2731` / `#a22633` | `#e43b44` | `#f6757a` / `#feae34` / `#fee761` | `#3e2731`, `#a22633`, `#e43b44`, `#f6757a`, `#feae34`, `#fee761` |
| **Romeu (Veludo Azul-Cobalto)** | `#181425` / `#124e89` | `#0099db` | `#2ce8f5` / `#ead4aa` / `#ffffff` | `#181425`, `#124e89`, `#0099db`, `#2ce8f5`, `#ead4aa`, `#ffffff` |
| **Mercúcio (Ameixa, Pluma & Aço)** | `#181425` / `#68386c` | `#b55088` / `#5a6988` | `#feae34` / `#fee761` / `#c0cbdc` | `#181425`, `#68386c`, `#b55088`, `#5a6988`, `#feae34`, `#fee761`, `#c0cbdc` |
| **Escada de Madeira de 3 Degraus** | `#3e2731` | `#733e39` | `#b86f50` / `#e4a672` | `#3e2731`, `#733e39`, `#b86f50`, `#e4a672` |
| **Peles & Cabelos** | `#733e39` / `#c28569` | `#e8b796` | `#ead4aa` | `#733e39`, `#c28569`, `#e8b796`, `#ead4aa` |

> **Contraste UI (WCAG 2.1):** Em caixas de diálogo `#181425`, nomes e destaques de Verona devem usar `#feae34` (`9,71:1`) ou `#f77622` (`6,49:1`) — **nunca** `#e43b44` em texto pequeno.

---

## 3. Regras Anti-"AI Slop" (Obrigatórias em Todos os Prompts)

1. **Pixel Art Genuíno, Zero Pintura Digital:**
   - Proibido *anti-aliasing* suave, desfoque gaussiano, *lens flare*, *bloom* fotográfico, gradientes contínuos ou render 3D plastificado.
   - Exigir **pixels inteiros visíveis, contornos escuros `#181425` de 1px, clusters bem definidos e dithering Bayer/xadrez 2×2 apenas em sombras arquitetônicas e céu**.
2. **Zero Formas Chapadas ou Genéricas:**
   - Cada pedra da sacada, tijolo de terracota, folha de hera, dobra de veludo e degrau de madeira deve ter **3 a 4 tons de sombreamento** com fonte de luz dupla (âmbar quente dos lampiões embaixo + prata fria do luar no topo).
3. **Separação Estrita de Personagens:**
   - Retratos (`julieta_afiada`, `romeu_teatral`, `mercuccio_sagaz`) devem ter **busto individual `64×64` (`.webp`)**, silhueta distinta e zero mistura de personagens na mesma célula.
4. **Silhueta Limpa para Recorte de Boss (`boss_verona_tragedy`):**
   - Gerar em fundo plano `#181425` sólido, sem partículas soltas tocando a borda externa, para que o flood-fill de alfa binário em `scripts/build-assets.mjs` recorte o sprite `128×128` sem halos nem furos.

---

## 4. Especificações & Prompts Exatos para Nano Banana

### 4.1 Cutscene Principal — `cap5_verona_sacada.png`
- **Destino:** `assets-raw/generated/cap5_verona_sacada.png` → `public/assets/cutscenes/cap5_verona_sacada.webp` (`480×320`, `3:2`, `<= 256` cores, lossless WebP).
- **Composição:** Plano médio aberto no pátio da *Casa di Giulietta* à noite. À esquerda/centro-alto, a sacada gótica de mármore/calcário claro saindo de um muro alto de tijolo terracota com janela trilobada e hera espessa. **Julieta** (vestido renascentista carmesim e ouro) inclina-se sobre o parapeito com mão erguida cortando o discurso. Abaixo no pátio de pedras e tapete veludo-ameixa, **Romeu** (gibão azul-cobalto) gesticula dramaticamente para a lua cheia prateada enquanto **Mercúcio** (chapéu emplumado, rapier no quadril) ri de braços cruzados à direita, e **Nathália** (cabelo liso castanho-escuro) apoia calmamente uma humilde escada de madeira de 3 degraus na parede de hera. Lampiões pendentes de latão derramam luz âmbar quente sobre o pátio; confetes dourados começam a cair no ar.
- **Prompt Nano Banana (`3:2`):**
```text
16-bit GBA/SNES pixel art cutscene, aspect ratio 3:2, crisp integer pixels, hard pixel edges, restricted Endesga 32 color palette (#181425 night outlines, #be4a2f and #d77643 terracotta brick, #8b9bb4 and #c0cbdc carved gothic limestone, #3e8948 ivy, #feae34 and #fee761 warm brass lantern light, #68386c velvet courtyard stone, #e43b44 crimson, #0099db cobalt blue). Nighttime courtyard of Casa di Giulietta in Verona: weathered warm terracotta brick facade with a Gothic trefoil arched window, thick climbing ivy vines, and hanging brass lanterns casting amber pools of light over velvet-and-stone flagstones. On an ornate carved 14th-century Gothic limestone balcony projecting from the wall, Juliet (brown hair with gold ribbon, Renaissance crimson and gold brocade gown with slashed sleeves) leans forward with one hand raised sharply to cut off Romeo's dramatic moon-oath gesture. Below in the courtyard, Romeo Montague (cobalt-blue velvet Renaissance doublet, puffed linen sleeves) points melodramatically toward a pale crescent/full moon in the #181425 indigo sky; beside him, Mercutio (plum asymmetrical tunic, feathered Renaissance cap, steel rapier at his hip) grins with witty amusement; on the right, Nathalia (young Brazilian woman, straight dark-brown hair, casual travel jacket) calmly props a humble 3-step oak wooden ladder against the ivy-covered wall directly under the balcony. Subtle 2x2 Bayer dithering in sky and warm lantern gradients, zero smooth airbrush, zero blur, zero bloom, authentic 16-bit handheld RPG event illustration.
```
- **Negative Prompt:** `blurry, smooth gradients, airbrush, 3D render, cel shading, photographic bokeh, lens flare, modern skyscrapers, generic anime, chibi distortion, watercolor, oil painting, text, watermark`.

---

### 4.2 Retratos de Diálogo (`64×64` `.webp`, pixel art)

> **Pipeline:** Gerar em `1:1` (individualmente ou em grade limpa `2×2` sem sobreposição entre células), fundo de estúdio noturno teatral `#181425` / `#262b44` com borda arquitetônica sutil ou fundo sólido escuro para recorte em `public/assets/portraits/*.webp`.

#### A) `julieta_afiada` — Julieta (Cortante & Prática)
- **Destino:** `public/assets/portraits/julieta_afiada.webp` (`64×64`, `<= 256` cores).
- **Direção Visual:** Busto 3/4 voltado à esquerda, queixo erguido, sobrancelha direita arqueada com humor afiado, lábios em sorriso irônico contido. Cabelo castanho-escuro com mecha solta e tiaras/fitas douradas (`#feae34`, `#fee761`). Vestido renascentista carmesim (`#a22633`, `#e43b44`, `#f6757a`) com decote quadrado bordado a ouro e mangas bufantes com fendas crema (`#ead4aa`). Luz principal âmbar de lampião na face esquerda e filete frio prateado de luar no contorno direito.
- **Prompt Nano Banana (`1:1`):**
```text
16-bit pixel art character dialogue portrait, 64x64 pixel density scaled crisp to 1:1, bust shot facing slightly left, Endesga 32 palette only (#181425 dark background and 1px pixel outline, #e8b796 and #c28569 warm skin shading, #e43b44 and #a22633 crimson gown, #feae34 and #fee761 gold embroidery, #ead4aa cream chemise). Juliet Capulet from Shakespeare's Verona: sharp-witted young Italian Renaissance noblewoman with dark chestnut hair tied with a delicate gold ribbon, one arched eyebrow and clever amused smirk as she interrupts a cliché oath. Wearing a crimson velvet Renaissance bodice with square neckline, gold brocade trim, and slashed sleeves showing cream linen. Warm amber lantern rim-light on one cheek, cool moonlit highlight on the other, 3-4 tone pixel shading per surface, clean pixel clusters, zero blur, zero anti-aliasing, classic GBA RPG dialogue portrait style.
```

#### B) `romeu_teatral` — Romeu Montéquio (Dramático & Melodramático)
- **Destino:** `public/assets/portraits/romeu_teatral.webp` (`64×64`, `<= 256` cores).
- **Direção Visual:** Busto 3/4 olhando para cima em pose teatral exagerada, mão direita sobre o coração, sobrancelhas dramáticas erguidas, expressão apaixonadamente confusa/poética. Cabelo ondulado escuro, gibão (*doublet*) ajustado de veludo azul-cobalto (`#124e89`, `#0099db`, `#2ce8f5` apenas no brilho de seda) com colarinho branco/linho (`#ead4aa`, `#ffffff`) e abotoadura dourada (`#feae34`).
- **Prompt Nano Banana (`1:1`):**
```text
16-bit pixel art character dialogue portrait, 64x64 pixel density scaled crisp to 1:1, bust shot tilted upward dramatically, Endesga 32 palette only (#181425 dark background and 1px outline, #124e89 and #0099db cobalt-blue velvet doublet, #ead4aa and #ffffff linen collar, #feae34 gold buttons, #e8b796 and #c28569 skin). Romeo Montague: earnest, overly theatrical young Renaissance nobleman with tousled dark hair, wide dramatic eyes gazing upward, one hand pressed earnestly to his chest in mid-declamation. Fitted cobalt-blue Renaissance doublet with slashed sleeves showing crisp ivory linen and subtle gold trim. Cool moonlight highlight along his brow and cobalt velvet folds, warm lantern bounce light underneath, crisp 3-4 tone pixel shading, zero soft gradients, GBA RPG portrait style.
```

#### C) `mercuccio_sagaz` — Mercúcio (Irônico, Rainha Mab)
- **Destino:** `public/assets/portraits/mercuccio_sagaz.webp` (`64×64`, `<= 256` cores).
- **Direção Visual:** Busto frontal-angulado com cabeça levemente tombada, sorriso enviesado sagaz de quem está prestes a fazer uma piada, olhos brilhantes. Chapéu renascentista inclinado de veludo ameixa (`#68386c`, `#b55088`) com pluma curvada em ouro/rosa (`#fee761`, `#f6757a`). Gola assimétrica, capa curta em ameixa com broche dourado e guarda da rapieira (`#8b9bb4`, `#c0cbdc`) visível na borda inferior do busto.
- **Prompt Nano Banana (`1:1`):**
```text
16-bit pixel art character dialogue portrait, 64x64 pixel density scaled crisp to 1:1, bust shot facing slightly right with a knowing sideways grin, Endesga 32 palette only (#181425 dark background and 1px outline, #68386c and #b55088 plum Renaissance tunic, #feae34 and #fee761 gold feather and trim, #8b9bb4 and #c0cbdc steel rapier hilt). Mercutio from Verona: witty, theatrical best friend with sharp eyes, raised eyebrow, and clever Queen Mab smirk. Wearing a tilted plum velvet Renaissance cap adorned with a sweeping golden feather, asymmetrical plum cloak with gold clasp, and the ornate steel basket-hilt of a rapier peeking at the lower shoulder edge. Warm amber lantern rim-light contrasting with cool slate-blue shadows, crisp 3-4 tone pixel shading, zero blur, zero smooth shading, GBA RPG portrait style.
```

---

### 4.3 Boss Sprite — `boss_verona_tragedy`
- **Destino:** `public/assets/sprites/boss_verona_tragedy.webp` (`128×128`, `<= 256` cores, **alfa binário com flood-fill a partir de `#181425`**).
- **Conceito ("Roteiro Trágico do Ato V"):** Emblema flutuante simbólico da tragédia teatral sendo vencida pelo humor: uma **máscara veneziana/teatral renascentista carmesim e dourada** (expressão originalmente dramática/chorosa rachando em sorriso dourado) sobreposta a uma **ampulheta antiga partida** cujo vidro estilhaçado deixa escapar areia dourada que se transforma em confete, tudo enlaçado por **ramos vivos de hera de Verona** e pequenas pétalas de rosa.
- **Prompt Nano Banana (`1:1`, fundo sólido `#181425`):**
```text
16-bit RPG battle boss sprite, centered 1:1 on a completely flat solid #181425 dark purple-black background with zero floor, zero aura halo, and zero border particles touching the edges. Endesga 32 palette only (#181425 background and crisp 1px outer silhouette, #a22633 and #e43b44 crimson mask, #feae34 and #fee761 filigree gold and glowing sand, #8b9bb4 and #c0cbdc shattered glass, #193c3e #265c42 #3e8948 #63c74d climbing ivy, #3e2731 and #733e39 antique wood frame). An ornate crimson-and-gold Renaissance Venetian theater mask (half tragic brow, golden filigree cracks glowing as if turning to comedy) resting over a cracked antique brass-and-wood hourglass with shattered glass panes spilling bright golden sand, all tightly wrapped in thick Verona ivy vines and small crimson rosebuds. Multi-tone 3-4 shade pixel art with crisp dithering on curved mask cheeks, strong readable silhouette at 128x128, zero soft glow, zero alpha fade, Undertale/GBA boss battle sprite aesthetic.
```

---

### 4.4 Keepsakes (`320×200`, `16:10`)

#### A) `gift_5` — Máscara de Verona & Escada de 3 Degraus (com Roteiro Reescrito)
- **Destino:** `public/assets/keepsakes/gift_5.webp` (`320×200`, `<= 256` cores).
- **Conceito:** Composição *still life* sobre pano de veludo ameixa-veronês (`#68386c`, `#3e2731`) iluminado por lampião: uma miniatura artesanal de **máscara teatral carmesim-e-ouro de Verona**, uma **escadinha charmosa de madeira de 3 degraus**, e o **exemplar encadernado de *Romeu e Julieta*** aberto com final feliz reescrito à mão em tinta dourada e uma fita vermelha (`#e43b44`, `#fee761`).
- **Prompt Nano Banana (`16:10` / `3:2` crop):**
```text
16-bit pixel art keepsake item illustration, 320x200 landscape composition, Endesga 32 palette only (#181425, #262b44, #68386c velvet cloth, #a22633 and #e43b44 crimson ribbon and mask, #feae34 and #fee761 gold trim, #733e39 and #b86f50 oak wood, #ead4aa parchment pages). Cozy top-down angled still life on a deep plum velvet table lit by warm lantern light: an ornate miniature crimson-and-gold Verona theater mask resting beside a charming handcrafted 3-step wooden ladder figurine and an open leather-bound book of "Romeo and Juliet" tied with a festive red gift ribbon, with golden ink sparkles and tiny golden confetti stars on the parchment pages. Crisp pixel clusters, 3-4 tone shading, 2x2 Bayer dithering on velvet folds, zero blur, classic handheld RPG key-item card art.
```

#### B) `photo_5` — Álbum #5: Sacada de Verona sem Tragédia
- **Destino:** `public/assets/keepsakes/photo_5.webp` (`320×200`, `<= 256` cores).
- **Conceito:** Foto polaroide/memória tirada pela Lagartixa Diretora no pátio de Verona: **Julieta** debruçada na sacada gótica de mármore mandando tchau/sorriso afiado, **Romeu** surpreso apontando para a **escada de 3 degraus** com cara de *"ela estava ali o tempo todo?!"*, **Mercúcio** jogando confete dourado com o chapéu emplumado, e **Nathália** fazendo sinal de paz/aprovação ao pé da escada sob os lampiões de latão e o muro de terracota com hera.
- **Prompt Nano Banana (`16:10` / `3:2` crop):**
```text
16-bit pixel art commemorative snapshot photo inside a thin cream-white pixel frame (#ead4aa / #ffffff), 320x200 landscape, Endesga 32 palette only. Candid night snapshot of the Verona courtyard party: terracotta brick wall covered in ivy, warm brass lanterns, carved pale limestone Gothic balcony. Juliet in her crimson-and-gold Renaissance gown waves cheerfully from the balcony while tossing golden confetti; below, Romeo in a cobalt-blue doublet stares in comical surprise at a humble 3-step wooden ladder leaning right against the wall; Mercutio in his plum tunic and feathered cap laughs with his rapier sheathed; Nathalia (straight dark-brown hair) stands by the ladder giving a relaxed thumbs-up. Joyful comedic friendship vibe, crisp pixel art, zero blur, zero watermark.
```

---

### 4.5 Tileset & Props de Verona — Pátio Veludo-Ouro & Sacada de Calcário (`16×16` / `32×32`)

Para alinhar o rendering em `src/overworld/tilemap.ts` e futuros atlases de tiles `16×16` da `zona5_verona.json`:

1. **Tile 9 — Pátio Veludo-Ouro Belle Époque (`16×16`, caminhável):**
   - **Borda:** Junta em pedra ardósia escura (`#3a4466` topo/esq, `#262b44` inf/dir) de `1px`.
   - **Centro (`14×14`):** Tapete/lajota de veludo ameixa-escuro (`#68386c` base, `#3e2731` sombra inferior, `#b55088` textura de trama em 2×2).
   - **Incrustação Dourada:** Em módulos `col % 3 === 0 && row % 3 === 0`, losango `4×4` em latão/ouro (`#feae34` borda, `#fee761` centro).
2. **Tile 8 — Calçamento de Pedra Antiga de Verona (`16×16`, caminhável):**
   - **Argamassa:** `#262b44` / `#181425`.
   - **Paralelepípedos:** 4 blocos assimétricos em `#3a4466` com chanfro superior de `1px` em `#5a6988` e musgo/hera ocasional `#265c42` nas juntas.
3. **Tile 11 (Variante Verona) — Muro Terracota & Moldura de Calcário (`16×16`, sólido):**
   - **Base Terracota:** Tijolos alternados `#be4a2f` e `#d77643`, juntas em `#733e39`, sombra base `#3e2731`.
   - **Borda Superior / Sacada de Calcário:** Coroamento de mármore/calcário gótico em `#c0cbdc` (topo), `#8b9bb4` (corpo esculpido), `#5a6988` (rebaixo em arco trilobado), com brotos de hera `#3e8948`/`#63c74d` pendendo `2–3px`.
4. **Props `32×32` específicos da Cena:**
   - `balcao_pedra`: Balaustrada gótica saliente de calcário claro com mísulas duplas e duas jardineiras laterais de hera + lampião de latão.
   - `escada_madeira`: Escada de carvalho de 3 degraus inclinada em 15° com travessas em `#b86f50`, sombra `#733e39`, pregos `#feae34` e contorno `#181425`.

- **Prompt Nano Banana (Folha Modular de Tileset `128×128`, grade `16×16`):**
```text
Top-down 2D RPG pixel art tileset sheet on an exact 16x16 grid (8x8 tiles total, crisp integer pixels, zero spacing gaps), Endesga 32 palette only. Row 1: Verona Belle Epoque courtyard floor tiles featuring dark plum velvet flagstones (#68386c, #3e2731) framed by slate stone borders (#3a4466) and tiny 4x4 gold-brass diamond inlays (#feae34, #fee761). Row 2: weathered medieval cobblestone street tiles (#3a4466, #5a6988, #262b44 mortar) with sparse ivy moss (#265c42). Row 3: warm Italian terracotta brick wall tiles (#be4a2f, #d77643, #733e39) with climbing dark-green ivy vines (#193c3e, #3e8948, #63c74d). Row 4: carved Gothic pale limestone/marble balcony railing and trefoil arch wall caps (#c0cbdc, #8b9bb4, #5a6988) plus a 32x32 3-step wooden oak ladder prop (#b86f50, #733e39) and hanging brass courtyard lantern (#feae34, #fee761). Orthogonal top-down 3/4 RPG perspective, 1px dark #181425 outlines where needed, zero blur, zero anti-aliasing.
```

---

## 5. Checklist de Auditoria do Capítulo
- [ ] Zero pixels fora de `assets-raw/palettes/endesga-32.json` (`node scripts/optimize-media.mjs --check`).
- [ ] `boss_verona_tragedy.webp` recortado em `128×128` com alfa binário limpo a partir de `#181425` (sem furos internos nem halo).
- [ ] Retratos `julieta_afiada`, `romeu_teatral`, `mercuccio_sagaz` claramente legíveis em preview móvel `390×844` (sem personagens fundidos).
- [ ] Nenhum termo proibido presente em títulos, labels, prompts ou docs.
- [ ] Orçamento total de `dist/` dentro do teto de CI (`30.720 KB / 30 MB`, ideal até `24.576 KB / 24 MB`).
