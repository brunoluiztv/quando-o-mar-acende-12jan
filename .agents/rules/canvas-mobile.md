---
trigger: glob
globs: "src/**"
description: Regras de renderização pixel-perfect, sprites 4-direções, controles touch sem oclusão, áudio iOS Safari e orçamento PWA de 30 MB.
---

# Regras Mobile, Canvas 2D & Orçamento PWA

- **Canvas 2D Pixel-Perfect:** Mantenha o canvas lógico `270×480` com `ctx.imageSmoothingEnabled = false` e `image-rendering: pixelated` em todo redraw.
- **Pixel-Art Nítido em Elementos DOM (`<img>`):** Aplique obrigatoriamente `image-rendering: pixelated; image-rendering: crisp-edges;` em todas as tags `<img>` que exibam assets do jogo (`.cutscene-img`, `.dlg-portrait`, `.dex-portrait`, `.keepsake-card img`, `.album-item img`, `.card-crest-art`, `.card-filigree-art`), nunca apenas no `<canvas>`.
- **Contrato de Sprite 4 Direções & Hitbox:** A protagonista exige 8 linhas completas no atlas (`nathalia_idle_{down,up,left,right}` e `nathalia_walk_{down,up,left,right}`, com 4 quadros reais e alternância de pernas em `scripts/lib/nathalia-sprites.mjs`), alinhando a *hitbox* dos pés (`[px + 2 .. px + 14, py + 8 .. py + 15]`) à ancoragem visual `drawY = py - (drawH - 16)` em tiles `16×16`.
- **Prevenção de Soft-Lock em Gatilhos & Portais Overworld:** Nunca decremente `portalCooldownMs` enquanto diálogos, cutscenes, keepsakes, batalhas ou minigames estiverem abertos. Ao acionar qualquer `trigger` repetível ou `portal` bloqueado, limpe `tapTarget = null` e reposicione a protagonista via `resolveMovement` para fora do raio/caixa de ativação (`radius + margem`), adicionando timeout anti-stuck ao `tap-to-walk`.
- **Tela Inicial Imersiva:** Mantenha `#title-screen` (`src/ui/titleScene.ts`) em tela cheia com a animação de Bruno no laptop (`title_desk_sheet.webp`), Molly na mesa, balões de pensamento e botão simples `Start`.
- **Isolamento de Toque & Modo Sol AAA:** Confine `touch-action: none` exclusivamente ao contêiner `#game-stage` — nunca em `body` ou `html`, preservando `@panzoom/panzoom` no Cartão 3D e a rolagem do modal Modo Sol (`#000000` sobre `#FFFFFF`).
- **Trackpad & Áudio iOS Safari:** Na caixa de batalha, use trackpad relativo por delta abaixo da arena para o polegar não cobrir a ALMA. No primeiro toque (`Start`), execute `if ('audioSession' in navigator) { (navigator as any).audioSession.type = 'playback'; }` e `audioContext.resume()` para tocar mesmo com o silencioso do iPhone ativo.
- **Orçamento PWA Sincronizado (30 MB):** Mantenha alinhados o teto rígido de **30.720 KB (30 MB)** e alvo ideal de **24.576 KB (24 MB)** entre `AGENTS.md`, `scripts/check-budget.mjs` e `vite.config.ts` (`workbox.maximumFileSizeToCacheInBytes`).
