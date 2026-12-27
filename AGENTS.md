# AGENTS.md — Quando o Mar Acende: 12 de Janeiro

## Invariantes Globais do Projeto
1. **Título & Identidade:** O título oficial é **Quando o Mar Acende — 12 de Janeiro**. A protagonista é sempre **Nathália** (estudante de Engenharia de Bioprocessos e Biotecnologia, cabelo liso escuro/castanho, humor esperto/irônico natural que derrete com bichinhos).
2. **Termos Proibidos:** `"veterana"` / `"Veterana"`, `"maré de quórum"` / `"mare de quorum"`, e `"Destinazione Proxima"` são **terminantemente proibidos** em diálogos, HUD, código, títulos e documentação.
3. **Tom & Data:** Presente de aniversário de **12 de Janeiro (`12/01`)** baseado em **amizade próxima, humor cúmplice e afeto genuíno** (sem subtexto romântico de casal).
4. **Padrão Anti-Genérico (Escrita, Lore & Arte):**
   - Português falado natural; nunca repita jargão científico fora da cena em que ele faz sentido.
   - Respeite rigorosamente as lores originais (ex.: *Treaty Line* impede vampiros em La Push; Ezylryb é *Whiskered Screech Owl* caolho/despenteado; Julieta corta juras pela lua no Ato II Cena 2; Warpaint usa Fender Jaguar 1966 / Precision Bass).
   - **Zero arte chapada:** proibido usar `fillRect` simples ou ovais genéricos como sprite/retrato final, e proibido fundir personagens distintos em um único retrato coletivo.
5. **Arquitetura Visual & Orçamento Offline:**
   - Canvas 2D lógico **`270×480 px`** (`ctx.imageSmoothingEnabled = false`, `image-rendering: pixelated`), Pixel Art HD indexado (`<= 256` cores por asset `.webp` com alfa limpo) mantendo acentos de UI em `#181425`, `#2ce8f5`, `#feae34` e `#fee761`.
   - Zero Three.js / WebGL; envelope e cartão em DOM/CSS 3D + `@panzoom/panzoom`.
   - Build completo em `dist/` com teto rígido de CI elevado para **30.720 KB / 30 MB** (ideal até **24.576 KB / 24 MB**).
6. **Acessibilidade Sob o Sol (WCAG 2.1):**
   - Na caixa `#181425`, use `#F77622` (`6,49:1`) ou `#FEAE34` (`9,71:1`) em texto pequeno (nunca `#E43B44`).
   - No modal **Modo Sol**, use estritamente `#000000` sobre `#FFFFFF` (`21,00:1` AAA).
7. **Zona Blindada de Roteiro:** Agentes só escrevem em `content/story/drafts/`. A pasta de revisão humana é protegida por `PreToolUse` hook.
