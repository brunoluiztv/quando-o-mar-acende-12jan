# AGENTS.md — Maré de Quórum: 12 de Janeiro

## Invariantes Globais do Projeto
1. **Protagonista:** O nome é sempre **Nathália** (estudante de Engenharia de Bioprocessos e Biotecnologia). A palavra `"veterana"` / `"Veterana"` é **terminantemente proibida** em diálogos, HUD, código, títulos e documentação.
2. **Tom & Data:** Presente de aniversário de **12 de Janeiro (`12/01`)** baseado em **amizade próxima, humor cúmplice e afeto genuíno** (sem subtexto romântico de casal).
3. **Arquitetura Visual:**
   - Canvas 2D HTML5 lógico retrato fixo em **`240×426 px`** (`ctx.imageSmoothingEnabled = false`, `image-rendering: pixelated`).
   - Paleta **Endesga 32** estrita (zero *mixels*, zero cores fora da paleta nos sprites/cutscenes).
   - Zero Three.js / WebGL pesado. O envelope e o cartão usam DOM/CSS 3D + `@panzoom/panzoom`.
4. **Orçamento Offline:** O build completo em `dist/` (incluindo áudio `.m4a`, fontes `.woff2`, sprites e cutscenes) deve permanecer abaixo de **3.500 KB** (teto rígido de CI: `5.000 KB`).
5. **Acessibilidade Sob o Sol (WCAG 2.1):**
   - Na caixa de diálogo escura `#181425`, nunca use `#E43B44` em texto pequeno; use `#F77622` (`6,49:1`) ou `#FEAE34` (`9,71:1`).
   - No modal **Modo Sol**, use estritamente `#000000` sobre `#FFFFFF` (`21,00:1` AAA).
6. **Fatos Verificados da Astra Centauri:**
   - Banda de Porto Alegre/RS (`@astracentauri_`), singles *Garrafa de Klein* (Ré menor, 78 BPM) e *Pelas Minhas Mãos* (clipe com a Lagartixa Filmes), shows no Bar Glória (Cidade Baixa).
   - **Proibido** citar `"Destinazione Proxima"` ou referências italianas (pertencem a outro artista homônimo).
7. **Zona Blindada de Roteiro:** Agentes só escrevem em `content/story/drafts/`. A pasta `content/story/reviewed/` é exclusiva para revisão humana e protegida por `PreToolUse` hook.
