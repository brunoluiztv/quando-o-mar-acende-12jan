---
trigger: glob
globs: "content/story/**"
description: Protege content/story/reviewed/ contra escrita por agentes e direciona rascunhos para drafts/.
---

# Guarda do Roteiro Humano

- Nunca crie, edite, mova ou sobrescreva arquivos em `content/story/reviewed/`.
- Todo rascunho gerado por agentes deve ir para `content/story/drafts/`.
- A leitura de `content/story/reviewed/` permanece permitida apenas para compilação (`story:compile`) e QA (`story:validate`, `story:lint`).
