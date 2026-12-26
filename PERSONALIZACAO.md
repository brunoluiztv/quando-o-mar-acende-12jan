# Guia de Personalização — *Quando o Mar Acende: 12 de Janeiro*

O jogo já está **100% pronto, completo e jogável**, mas você pode personalizar facilmente qualquer fala, piada interna ou o texto da carta de aniversário sem risco de um agente sobrescrever suas edições.

## 1. Como funciona a Zona Blindada (`content/story/reviewed/`)
- Por segurança, a pasta `content/story/reviewed/` é **somente leitura** para agentes de IA (protegida pelo hook `PreToolUse`).
- Quando quiser editar com segurança no seu terminal:
  ```powershell
  pnpm run story:promote
  ```
  Esse comando copia `content/story/drafts/main.ink` e `content/story/drafts/carta-12-jan.json` para `content/story/reviewed/`. A partir desse momento, o build sempre dá prioridade aos arquivos de `reviewed/`.

## 2. Onde editar o Cartão de Aniversário
Abra `content/story/reviewed/carta-12-jan.json` e edite:
- `front.title` e `front.subtitle` (capa do pergaminho Belle Époque)
- `back.paragraphs` (os parágrafos da sua carta — o **Modo Sol AAA** também lê automaticamente desse mesmo arquivo!)
- `back.signature` e `back.ps` (assinatura do Bruno e P.S. da Molly)

## 3. Onde adicionar piadas internas no Roteiro
Abra `content/story/reviewed/main.ink` (recomendado usar o editor gratuito **Inky** ou o **VS Code** com a extensão *Ink Language*):
- `=== z1_mochila_bioprocessos ===`: piada interna da faculdade / laboratório de Bioprocessos.
- `=== festa_bruno ===`: falas do Bruno nas brincadeiras de susto, cosquinha e conversa de coração.
- `=== festa_molly ===`: manias extras da Molly.
- `=== festa_presente_1 ===` até `=== festa_presente_6 ===`: mimos personalizados em cada caixa de presente.

## 4. Como validar suas edições antes de publicar
```powershell
pnpm run qa
```
O comando verifica automaticamente:
1. Trava `reviewed/` intacta.
2. Compilação `.ink` → JSON sem erros.
3. Grafo 100% livre de *soft-locks* e todos os finais/presentes alcançáveis.
4. Nenhum balão ultrapassando o limite confortável do celular (`<= 135` caracteres visíveis) e zero menções a `"veterana"`.
5. Build PWA offline abaixo de **3,5 MB**.
