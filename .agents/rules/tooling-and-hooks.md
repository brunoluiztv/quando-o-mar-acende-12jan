---
trigger: always_on
description: Regras operacionais para o hook PreToolUse de proteção do roteiro e execução de CLIs em caminhos Windows com '+' e PowerShell 5.1.
---

# Regras de Tooling, Hooks & Ambiente Windows

1. **Hook `PreToolUse` de Proteção do Roteiro (`scripts/guard-reviewed-story.mjs`):**
   - O hook inspeciona todas as strings de argumentos em `write_file`, `edit_file` e `run_command` e bloqueia imediatamente qualquer chamada que contenha o caminho literal da **pasta de revisão humana**.
   - Agentes devem escrever exclusivamente em `content/story/drafts/` e referir-se à pasta protegida apenas de forma descritiva (*"pasta de revisão humana"*), usando `npm run story:promote` quando o usuário aprovar a promoção.
2. **Caminhos Windows com `+` (ex.: `PROJETOS + FERRAMENTAS DEV`):**
   - Evite `npx tsc` ou `npx vite` quando o caminho absoluto contiver `+`; invoque os binários diretamente via Node:
     - `node node_modules/typescript/bin/tsc --noEmit`
     - `node node_modules/vite/bin/vite.js build`
3. **PowerShell 5.1:**
   - Não use `&&` ou `||` no `run_command`; encadeie comandos independentes/sequenciais com `;` e verifique `$LASTEXITCODE`.
