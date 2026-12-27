# Lore & Art Direction Bible — *Quando o Mar Acende — 12 de Janeiro*

Guia consolidado de direção de arte, fidelidade de lore primária, disciplina de paleta e orçamento técnico para todos os **7 capítulos** de **Quando o Mar Acende — 12 de Janeiro**.

---

## 1. Identidade, Tom & Invariantes Globais

- **Título Oficial:** **Quando o Mar Acende — 12 de Janeiro** (`12/01`).
- **Protagonista:** **Nathália**, estudante de Engenharia de Bioprocessos e Biotecnologia — cabelo liso escuro/castanho (`#3e2731` / `#733e39`), blusa creme-bege (`#ead4aa`), jeans azul (`#124e89` / `#3a4466`) e bolsa transversal caramelo (`#733e39`); humor esperto/irônico natural que derrete com bichinhos.
- **Tom Emocional:** Presente de aniversário (`12/01`) focado em **amizade próxima, humor cúmplice e afeto genuíno**, sem subtexto romântico de casal.
- **Escrita Natural:** Português falado fluido e humano; termos científicos aparecem apenas onde fazem sentido na cena (sem repetições artificiais fora de contexto).
- **Lista de Termos Proibidos (`AGENTS.md` §2):** Zero ocorrências em diálogos, UI, código, prompts, legendas ou documentação.

---

## 2. Arquitetura Técnica, Canvas & Orçamento Offline

| Parâmetro | Especificação Obrigatória | Ferramenta / Validação |
| --- | --- | --- |
| **Resolução Lógica** | `270×480 px` (Canvas 2D, `ctx.imageSmoothingEnabled = false`, `image-rendering: pixelated`) | `src/` |
| **Retratos de Diálogo** | **Estritamente `64×64 px`** em `.webp` lossless (1 personagem por retrato, busto sobre `#181425`) | `scripts/optimize-media.mjs` |
| **Sprites Overworld / Boss** | Overworld chibi `40×52` (hitbox `12×8` na base, fundo chroma `#00FF00`), Boss `128×128` (fundo sólido `#181425`, **alfa binário `0`/`255`**) | `scripts/build-assets.mjs` & `optimize-media.mjs` |
| **Cutscenes & Keepsakes** | Cutscenes `480×320` (`3:2`), Keepsakes `320×200` (`16:10`), formato `.webp` lossless `<= 256` cores indexadas | `scripts/optimize-media.mjs` |
| **Tileset Overworld** | `16×16 px` *seamless* (Y-sorting de profundidade, água animada em 4 frames) | `src/overworld/tilemap.ts` |
| **Cartão & Envelope 3D** | DOM/CSS 3D + `@panzoom/panzoom` (**zero Three.js / WebGL**) | `src/` |
| **Orçamento de Build (`dist/`)** | **Teto rígido de CI: `30.720 KB` (`30 MB`)** · **Meta ideal: até `24.576 KB` (`24 MB`)** | `scripts/check-budget.mjs` |

---

## 3. Paleta Obrigatória (Endesga-32) & Acessibilidade WCAG 2.1

Todo asset visual em `public/assets/` é quantizado estritamente para as **32 cores** de `assets-raw/palettes/endesga-32.json` (`0` pixels fora da paleta; máximo de `256` cores indexadas por `.webp`).

### 3.1 Acentos Principais de UI & Ambientação
- **Base Noturna & Contorno Universal:** `#181425` (nunca preto puro `#000000` em pixel art), `#262b44`, `#3a4466`.
- **Bioluminescência (*Aliivibrio fischeri*, 450–490 nm) & Brilho Mágico:** `#2ce8f5`, `#0099db`, `#124e89`, `#ffffff`.
- **Âmbar, Ouro & Luz de Festa (`12/01`):** `#feae34`, `#fee761`, `#f77622`.
- **Madeira, Pele & Restinga:** `#3e2731`, `#733e39`, `#b86f50`, `#e4a672`, `#ead4aa`, `#e8b796`, `#c28569`, `#193c3e`, `#265c42`, `#3e8948`, `#63c74d`.
- **Carmesim, Vitral & Flores:** `#a22633`, `#e43b44`, `#be4a2f`, `#d77643`, `#68386c`, `#b55088`, `#f6757a`.

### 3.2 Contraste Sob o Sol (WCAG 2.1)
- **Sobre caixa `#181425`:** Use `#FEAE34` (`9,71:1`) ou `#F77622` (`6,49:1`) para texto pequeno e destaques. **Nunca** use `#E43B44` em texto pequeno sobre `#181425`.
- **Modal Modo Sol:** Estritamente `#000000` sobre `#FFFFFF` (`21,00:1` AAA).

---

## 4. Padrão Anti-"AI Slop" & Qualidade Pixel Art

1. **Pixel Grid Autêntico (16-bit SNES / GBA):** Clusters de pixels nítidos, contornos fechados de `1 px` em `#181425`, sombreamento em **3–4 tons com *hue-shifting*** e dithering 2×2 pontual. Proibido *anti-aliasing* suave, desfoque gaussiano, *bloom* fotográfico, pinceladas de pintura digital ou *mixels*.
2. **Zero Arte Chapada:** Proibido entregar `fillRect` simples ou ovais genéricos como sprite, retrato ou tile final.
3. **Retratos Individuais (`64×64`):** Nunca fundir múltiplos personagens ou integrantes de banda num único retrato. Cada `speaker:expr` possui busto próprio com silhueta e iluminação distintas.
4. **Higiene de Recorte & Chroma:**
   - Sprites overworld em fundo chroma `#00FF00` não podem usar verde-limão fluorescente nas roupas (especialmente mantos de Frodo, Aragorn e Legolas — usar `#193c3e`, `#265c42`, `#3e8948`).
   - Sprites de chefe em fundo sólido `#181425` precisam de borda externa fechada sem partículas soltas tocando as margens para o *flood-fill* binário (`0`/`255`) preservar sombras internas.
5. **Props Sempre Aterrizados:** Pipetas, frascos, instrumentos musicais, cangas, envelopes e bichinhos sempre descansam sobre apoio físico com sombra projetada — **zero objetos flutuando** (em especial o alaúde de Twilight, sempre preso pelas garras e correia).
6. **Expressões Sem Clichês:** Para `nathalia_derretida`, usar rubor pixelado `#f6757a` e *catchlights* estelares `#ffffff`/`#fee761` nas íris — **nunca** olhos de emoji de coração.

---

## 5. Âncoras de Lore Primária por Capítulo (7 Capítulos)

| Cap. | Zona / Mapa | Ambientação & Lore Canônica Obrigatória | Elenco & Assets-Chave (`docs/concept-art/`) |
| --- | --- | --- | --- |
| **1** | `zona1` (`zona1_praia.json`) | **Praia Ensolarada & Restinga (12/01):** Dunas com *Ipomoea pes-caprae* (folhas bilobadas, flores magenta `#b55088`/`#f6757a`), *Eugenia uniflora*, kit portátil com micropipeta **P200** (ponteira amarela `#fee761`) e Erlenmeyer de *Marine Broth* (~20 g/L NaCl) + AHL brilhando a **450–490 nm** (`#2ce8f5`). | Nathália (`4` expr.), Soren (*Tyto alba*, disco cardíaco, elmo prata/ouro e `sem_elmo`), Gylfie (*Micrathene whitneyi*, sem tufos, sobrancelhas brancas, olhos amarelo-pálido), Rowlet (gravata 2 folhas), Pikachu (sem coleira), Eevee (`cap1-praia.md`). |
| **2** | `zona2` (`zona2_penhasco_gahoole.json`) | **Penhasco de Ga'Hoole (Mar de Hoolemere):** Ventania atlântica no crepúsculo, pinheiros tortos, rampa de voo térmico. Respeita *Guardians of Ga'Hoole* (Kathryn Lasky) e o marco de **2003** de Twilight (5 anos antes de 2008). | Ezylryb (*Megascops trichopsis*: pequeno, **olho esquerdo cicatrizado/caolho**, **uma garra faltando**, bigodes rictais, penas despenteadas) e Twilight (*Strix nebulosa*: cabeça redonda **sem penachos**, disco concêntrico, gravata branca, **alaúde de 4 cordas firme nas garras**) (`cap2-gahoole.md`). |
| **3** | `zona3` (`zona3_lapush.json`) | **Treaty Line, La Push (2008):** First Beach (WA) com *sea stacks*, Sitka spruce, areia de ardósia molhada, fogueira em *driftwood* e **Treaty Line** impedindo vampiros de cruzar para a praia Quileute; enseada escura acesa pela luciferase de *A. fischeri*. | Bella (parka **verde-oliva** 2008), Edward (peacoat carvão atrás da linha), Jacob (moletom ferrugem, pré-transformação 2008), Alice (pixie preto, cachecol, jaqueta ameixa, spoiler das **sete caixas**), Charlie (bigode, farda Forks, térmica), Lagartixa Diretora (*Hemidactylus mabouia*, boina + câmera), `boss_quorum_tide` (`cap3-lapush.md`). |
| **4** | `zona4` (`zona4_cidade_baixa_palco.json`) | **Beco da Cidade Baixa & Palco (POA):** Tijolo terracota, paralelepípedos, pôster do **Bar Glória** (Rua Lima e Silva), vitral triangular de **Garrafa de Klein** em rosa `#b55088` e ciano `#2ce8f5`, tablado de madeira e pista de veludo. | **Astra Centauri** (Álvaro Lázaro e Isabela Augusto; *"Garrafa de Klein"*, 78 BPM, Dm) + **Warpaint** com equipamento real: Emily (**1966 Olympic White Fender Jaguar**), Jenny Lee (**Rickenbacker 4001** / Precision Bass secundário, cabelo escuro — nunca loira), Theresa (**1966 Dakota Red Fender Mustang**), Stella (caixa **Ludwig Acrolite**, pratos **Istanbul**) (`cap4-cidade-baixa.md`). |
| **5** | `zona_lotr` (`zona_lotr_terra_media.json`) | **Terra-média — Estrada de Valfenda & Condado:** Caminho do Condado, arco das Portas de Durin com runa *ithildin* **"Mellon"** (`#2ce8f5`), árvores **Mallorn** douradas de tronco prateado e riacho de Lothlórien com ponte de pedra. | Gandalf (chapéu pontudo, barba prata, cajado, *Old Toby*, dragão de fogos verde-ouro), Frodo (*Ferroada* com brilho `#2ce8f5`), Sam (frigideira na mochila), Aragorn (*athelas* / folha-de-rei), Legolas (tranças, arco longo), Gimli (barba ruiva trançada, elmo anão, machado), `gift_7` & `photo_7` (`cap5-terra-media.md`). |
| **6** | `zona5` (`zona5_verona.json`) | **Pátio & Sacada de Verona (Ato II, Cena 2):** *Casa di Giulietta* em tijolo terracota, janelas trilobadas, hera, lampiões de latão e sacada gótica de calcário. Julieta corta a jura pela lua inconstante e Nathália resolve o Ato V com uma **escada de 3 degraus**. | Julieta (veludo carmesim/ouro, sagaz), Romeu (veludo azul-cobalto, teatral), Mercúcio (ameixa, pluma, florete, humor da Rainha Mab), `boss_verona_tragedy`, `gift_5` & `photo_5` (`cap6-verona.md`). |
| **7** | `zona6` (`zona6_pier.json`) | **Grande Píer Estrelado (`12/01`), Tela Inicial & Cartão Belle Époque:** Pranchas úmidas com pregos de latão, lanternas âmbar, farol ao longe, mar aceso em `#2ce8f5`, bolo com velas ciano e papelaria Art Nouveau `N • 12/01` (lacre *sang-de-bœuf*, brasão coruja + Garrafa de Klein + onda). | Bruno (cabelo cacheado escuro, óculos, moletom vermelho com estampa de gato, All Stars vermelhos), **Molly** (gata **Bombay** preta com brilho acetinado `#262b44`/`#3a4466`/`#5a6988` + **rim light `1 px`** `#fee761`/`#2ce8f5` para nunca sumir em `#181425`, olhos dourados, coleira vermelha), `futuro_amigo` (retrato individual nítido) (`cap7-pier.md`). |

---

## 6. Documentos de Referência & Agentes Especialistas

- **Conceito & Prompts por Capítulo:** `docs/concept-art/cap1-praia.md` .. `docs/concept-art/cap7-pier.md`
- **Agentes de Direção de Arte:** `.agents/agents/art-cap1-praia.md` .. `.agents/agents/art-cap7-pier.md`
- **Scripts de Verificação:**
  - `node scripts/build-maps.mjs` — gera os 7 JSONs de mapa e valida caminhabilidade.
  - `node scripts/compile-story.mjs` — compila o roteiro `main.ink` e copia `carta-12-jan.json`.
  - `node scripts/validate-story-graph.mjs` — valida estritamente todos os nós, mapas, áudios, cutscenes, keepsakes e retratos (0 bypasses).
  - `node scripts/lint-dialogue.mjs` — audita termos proibidos e limite de `135` caracteres visíveis no mobile.
  - `node scripts/optimize-media.mjs --check` — verifica `<= 256` cores, alfa binário em `sprites/` e `64×64` em `portraits/`.
  - `node scripts/check-budget.mjs` — audita `dist/` contra a meta de `24.576 KB (24 MB)` e o teto de `30.720 KB (30 MB)`.
