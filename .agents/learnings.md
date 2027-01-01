# `/learn` — Registro de Melhorias Contínuas & Lições de Engenharia

Lições técnicas e criativas consolidadas durante a evolução do projeto **Quando o Mar Acende — 12 de Janeiro** para evitar regressões futuras.

---

## 1. Pixel-Grid Center Sampling vs. Downsampling Borrado (`lanczos3`)
- **Problema observado:** Redimensionar imagens geradas por IA usando interpolação padrão (`lanczos3` / bilinear) cria halos semitransparentes, mistura cores fora da paleta e destrói o contorno pixel-art nítido.
- **Solução consolidada (`scripts/build-assets.mjs`):**
  - Usar **`resampleNearestCenter`** (amostragem exata pelo centro de cada célula de destino em grade inteira) com remoção prévia de fundo por *flood-fill* (`removeExteriorBgFloodFill`) e supressão de *green spill*.
  - Limpar pixels órfãos de 1 px e unificar contornos escuros em `#181425` (`cleanExteriorOutline` + `anchorToEndesga32`).
  - Quantizar com **`dither: 0`** (zero pontilhamento fotográfico), alfa binário (`0` ou `255`) em sprites e exportação WebP *lossless* (`<= 256` cores), validados por `scripts/optimize-media.mjs --check`.

## 2. Contrato de Atlas 4 Direções & Alinhamento de Hitbox dos Pés
- **Problema observado:** Sprites com uma única pose estática parecem rígidos, e desenhar sprites altos (`40×52`) sem ancoragem coerente desloca a colisão em tiles `16×16`.
- **Solução consolidada (`scripts/lib/nathalia-sprites.mjs` & `src/overworld/sprites.ts`):**
  - Manter o contrato completo de 8 linhas para a protagonista no atlas (`characters_atlas.json`): `nathalia_idle_{down,up,left,right}` e `nathalia_walk_{down,up,left,right}` com **4 quadros** e alternância genuína de pernas/passos.
  - Alinhar a *hitbox* dos pés no overworld (`[px + 2 .. px + 14, py + 8 .. py + 15]`) à ancoragem visual `drawY = py - (drawH - 16)` e `drawX = px - Math.floor((drawW - 16) / 2)`, garantindo *Y-sorting* preciso com paredes, objetos e o seguidor Soren.

## 3. Autotiling Cardinal 4-Bit & Variantes por Hash Espacial
- **Problema observado:** Pisos e bordas desenhados com `fillRect` chapado quebram a profundidade e entregam aparência genérica.
- **Solução consolidada (`scripts/lib/tileset-builder.mjs` & `src/overworld/tilemap.ts`):**
  - Construir pisos com **variantes determinísticas via hash espacial** (`hash2`) e **autotiling cardinal de 4 bits** (N/E/S/W) para transições de costa, penhasco, madeira, estrada e gramado.
  - Preservar rigorosamente o canvas lógico **`270×480`** com `ctx.imageSmoothingEnabled = false` e `image-rendering: pixelated`.

## 4. Validação Automática de Grafo Ink Multi-Capítulo & Linter Mobile
- **Problema observado:** Em histórias ramificadas com 7 capítulos e variáveis de estado globais, escolhas secundárias ou repetições (3x) podem gerar *soft-locks*, tags de retrato/BGM sem arquivo correspondente ou falas longas demais para telas estreitas.
- **Solução consolidada (`scripts/validate-story-graph.mjs` & `scripts/lint-dialogue.mjs`):**
  - Compilar e percorrer automaticamente **todos os *knots* dos 7 mapas + portais + gatilhos repetíveis**, explorando **escolhas de 1º e 2º nível** com `inkjs`, conferindo existência de cada `#speaker:#expr`, `#bgm`, `#cutscene` e `#keepsake`.
  - Impor no linter editorial o teto de **`<= 135` caracteres visíveis** por balão de diálogo e checagem automática contra todos os termos proibidos definidos em `AGENTS.md`.

## 5. Armadilha do Hook `PreToolUse` (`scripts/guard-reviewed-story.mjs`)
- **Lição crítica de ferramenta:** O script `scripts/guard-reviewed-story.mjs` coleta **todas as strings de argumentos** enviadas em chamadas `write_file`, `edit_file` e `run_command` e bloqueia imediatamente qualquer chamada que contenha o caminho literal da pasta protegida de revisão humana.
- **Regra operacional:**
  - Agentes nunca escrevem na pasta de revisão humana (apenas em `content/story/drafts/`).
  - Mesmo em **documentação, comentários, mensagens ou comandos**, **nunca** escreva o caminho literal dessa pasta — refira-se sempre de forma descritiva como **"pasta de revisão humana"** (e use `npm run story:promote` quando o próprio usuário quiser promover rascunhos).

## 6. Escala do Orçamento Offline PWA (15 MB → 30 MB) & Isolamento de Toque Mobile
- **Lição de infraestrutura PWA:** A adição do Cap. 5 (Terra-média), retratos individuais `64×64`, cutscenes e 10 trilhas estéreo AAC 44.1 kHz exigiu alinhar em conjunto os três pontos que controlam o teto de cache offline:
  1. `AGENTS.md` (invariante de orçamento: teto rígido **30.720 KB / 30 MB**, ideal **24.576 KB / 24 MB**).
  2. `scripts/check-budget.mjs` (`HARD_CEILING_KB = 30720`, `IDEAL_BUDGET_KB = 24576`).
  3. `vite.config.ts` (`workbox.maximumFileSizeToCacheInBytes: 30 * 1024 * 1024` para o Service Worker pré-cachear todos os assets sem falhar).
- **Regra de toque mobile:** Confinar `touch-action: none` **estritamente** a `#game-stage` (nunca em `html` ou `body`), preservando os gestos de pinça/arrasto do `@panzoom/panzoom` no Cartão 3D e a rolagem natural no modal **Modo Sol (AAA)**.

## 7. Prevenção de Loop em Gatilhos & Portais Overworld
- **Problema observado:** Se `portalCooldownMs` continuar sendo decrementado enquanto diálogos/cutscenes estão abertos, ou se um gatilho circular (`ondas_exilio`) não empurrar a protagonista para fora de `radius + margem` e limpar `tapTarget`, fechar o diálogo após >2s re-dispara o mesmo evento em loop infinito (soft-lock).
- **Solução consolidada (`src/main.ts`):**
  - Pausar o decaimento de `portalCooldownMs` enquanto qualquer UI modal estiver aberta.
  - Em gatilhos e portais bloqueados, executar `resetMovementInputs()`, reposicionar via `resolveMovement` para fora do raio/caixa de ativação, e aplicar timeout anti-stuck no `tap-to-walk`.

## 8. Harmonização Pixel-Art 2D & Folhas 4×4 com `walk_left` Real
- **Problema observado:** Usar `sharp().resize()` (`lanczos3`) em cutscenes, omitir `image-rendering: pixelated` em tags `<img>`, ou deixar scripts de reparo via `git show` sobrescreverem masters atualizados pelo usuário degrada a consistência 2D pixel art; além disso, folhas `4×4` atualizadas podem trazer `walk_left` assimétrico real na linha 3.
- **Solução consolidada (`scripts/import-updated-images.mjs` & `scripts/build-assets.mjs`):**
  - Usar `resampleNearestCenter` + quantização `dither: 0` em cutscenes, retratos (`pixelizeCell2x` com fundo `#181425`) e keepsakes/Polaroids, `image-rendering: pixelated` em todas as `<img>` do DOM, e detecção de 4 linhas reais em `scripts/lib/nathalia-sprites.mjs`.
