# Guia de Personalização — *Quando o Mar Acende: 12 de Janeiro*

O jogo está **100% pronto e jogável**, e você pode personalizar falas, piadas internas, o texto do cartão de aniversário ou até colocar trechos originais de MP3/M4A das bandas e filmes.

## 1. Como funciona a Zona Blindada de Roteiro
- Por segurança, a pasta humana de revisão é **somente leitura** para agentes de IA (protegida pelo hook `PreToolUse`).
- Quando quiser editar com segurança no seu terminal:
  ```powershell
  pnpm run story:promote
  ```
  Esse comando copia `content/story/drafts/main.ink` e `content/story/drafts/carta-12-jan.json` para a pasta de revisão humana. A partir desse momento, o build sempre dá prioridade aos arquivos promovidos.

## 2. Como colocar MP3/M4A reais das bandas e filmes (Opcional)
O jogo já vem com **9 trilhas estéreo 44.1 kHz** multi-instrumento prontas. Se quiser substituir qualquer faixa por um trecho original:
1. Coloque seu `.mp3`, `.m4a` ou `.wav` na pasta `assets-raw/custom-audio/` com o ID exato da faixa:
   - `astra_garrafa_klein.mp3` (Palco Guitar Hero #1)
   - `warpaint_undertow_blue.mp3` (Palco Guitar Hero #2)
   - `pier_jam_pelas_maos.mp3` (Encore Guitar Hero #3 no Píer)
   - `praia_12jan.mp3`, `gahoole_ventos.mp3`, `la_push_lullaby_rain.mp3`, `verona_belle_epoque.mp3`, `battle_quorum_groove.mp3`, `mare_respiro.mp3`
2. Rode:
   ```powershell
   pnpm run audio:import
   ```
   O script normaliza o volume, converte para AAC estéreo otimizado e ressincroniza automaticamente o *beatmap* do Guitar Hero!

## 3. Onde editar o Cartão e as Piadas Internas
- **Cartão & Modo Sol AAA:** Edite `front` e `back` no JSON da carta (`carta-12-jan.json`).
- **Roteiro dos 6 Capítulos (`main.ink`):**
  - `=== z1_canga_convite ===` e `=== z1_bancada_biotech ===`: piadas da praia e da faculdade de Biotecnologia.
  - `=== z6_bruno ===` e `=== z6_molly ===`: interações de susto, cosquinha, conversa de coração e cafuné.
  - `=== festa_presente_1 ===` até `=== festa_presente_6 ===`: mimos ilustrados da Festa Livre.

## 4. Como validar suas edições antes de publicar
```powershell
pnpm run qa
```
O comando verifica automaticamente a trava de roteiro, compilação `.ink`, grafo anti-*soft-lock* dos 6 capítulos, linter editorial (`<= 135` caracteres por balão), build PWA, integridade de mídia HD e orçamento abaixo de **15 MB**.
