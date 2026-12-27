# Guia Prático de Revisão Pré-Deploy & Importação de Músicas

Este guia reúne tudo o que você precisa conferir antes de publicar o presente da Nathália (**Quando o Mar Acende — 12 de Janeiro**).

---

## 1. Como Importar Músicas e Sons Personalizados

O jogo já vem com **10 trilhas estéreo 44.1 kHz** prontas em `public/assets/audio/`. Se quiser substituir qualquer faixa por um `.mp3`, `.m4a`, `.wav`, `.ogg` ou `.flac` real:

1. Coloque os arquivos dentro da pasta **`assets-raw/custom-audio/`** com o **ID exato** da faixa desejada:
   - `praia_12jan` — Cap. 1: Praia da Restinga
   - `gahoole_ventos` — Cap. 2: Penhasco de Ga'Hoole (*David Hirschfelder — Flight Home*, recorte `0:25–1:55`)
   - `la_push_lullaby_rain` — Cap. 3: La Push (*Carter Burwell — Bella's Lullaby*, recorte `0:00–1:30`)
   - `astra_garrafa_klein` — Cap. 4 & Encore: Palco Guitar Hero #1 (*Astra Centauri — Garrafa de Klein*, recorte `0:05–1:35`)
   - `warpaint_undertow_blue` — Cap. 4 & Encore: Palco Guitar Hero #2 (*Warpaint — Common Blue*, recorte `0:15–1:45`)
   - `lotr_valfenda_caminhos` — Cap. 5: Terra-média (*Howard Shore — Concerning Hobbits*, recorte `0:00–1:30`)
   - `verona_belle_epoque` — Cap. 6: Pátio de Verona (*Nino Rota — A Time for Us*, recorte `0:00–1:30`)
   - `pier_jam_pelas_maos` — Cap. 7 & Encore: Píer Estrelado & Palco Guitar Hero #3 (*Astra Centauri — Pelas Minhas Mãos*, recorte `0:00–1:30`)
   - `battle_quorum_groove` — Batalhas em turnos (Twilight, Maré, Gandalf, Verona, Molly)
   - `mare_respiro` — Final após soprar as velas & abertura do Envelope 3D

2. Rode no terminal (requer `ffmpeg` e `ffprobe` no PATH):
   ```powershell
   npm run audio:import
   ```
   O script recorta trechos de até 90 s, normaliza o volume (`loudnorm`), converte para **AAC estéreo 44.1 kHz (112 kbps)** e **ressincroniza automaticamente o *beatmap* do Guitar Hero** caso você troque `astra_garrafa_klein`, `warpaint_undertow_blue` ou `pier_jam_pelas_maos`.

3. Valide todo o projeto e garanta que o build continua abaixo de **30 MB**:
   ```powershell
   npm run qa
   ```

---

## 2. Roteiro Objetivo de Revisão Pré-Deploy

### Passo 1 — Conferir a Arte Visual (`public/assets/`)
Abra e confira rapidamente as pastas de mídia final exportadas em `.webp`:
- **`public/assets/cutscenes/`**: cenas de entrada dos 7 capítulos (`cap1_praia_restinga.webp` até `cap6_pier_12jan.webp`, incluindo `cap_lotr_terra_media.webp`).
- **`public/assets/portraits/`**: retratos individuais `64×64` sombreados (Nathália em 4 expressões, Bruno em 5, Molly em 2, Gandalf, Frodo, Sam, Aragorn, Legolas, Gimli, Soren, Ezylryb, Gylfie, Twilight, Edward, Alice, Jacob, Bella, Charlie, Astra Centauri, Warpaint, Julieta, Romeu, Mercúcio, Lagartixa e Futuro Amigo).
- **`public/assets/keepsakes/`**: os 7 presentes (`gift_1.webp`..`gift_7.webp`) e as 7 fotos da Câmera Lagartixa (`photo_1.webp`..`photo_7.webp`).
- **`public/assets/sprites/`**: `characters_atlas.webp`, `tileset_floor.webp`, `tileset_props.webp` e `title_desk_sheet.webp` (animação do Bruno na tela inicial).

### Passo 2 — Revisar Roteiro e Carta (e Promover com Segurança)
1. Edite os textos desejados em:
   - **`content/story/drafts/main.ink`** (falas dos 7 capítulos: confira especialmente `prologo_12jan`, `z1_bancada_biotech`, `z_lotr_gandalf`, `z_lotr_enigma_durin`, `z5_encontro_sacada`, `z6_bruno`, `z6_molly`, `z6_bolo_chefe` e `festa_presente_1`..`festa_presente_7`).
   - **`content/story/drafts/carta-12-jan.json`** (capa e verso da carta de aniversário).
2. Mantenha cada linha de diálogo com no máximo **135 caracteres visíveis** (para não apertar os balões no celular).
3. Quando estiver satisfeito, promova seus arquivos para a **pasta de revisão humana** (que impede sobrescrita por agentes de IA):
   ```powershell
   npm run story:promote
   ```

### Passo 3 — Testar Jogabilidade e Áudio no Navegador (`npm run dev` / `npm run preview`)
Simule a tela mobile retrato (`390×844`) e verifique o fluxo completo:
1. **Tela Inicial:** sprite animado do Bruno programando + botão **Start** desbloqueando o áudio no primeiro toque.
2. **7 Capítulos completos:** Praia → Penhasco de Ga'Hoole → La Push → Cidade Baixa → **Terra-média (Gandalf, Portas de Durin `Mellon` e fogos de dragão)** → Verona → Píer Estrelado.
3. **Guitar Hero & Minigames:** teste ao menos uma faixa no palco do Cap. 4 e o Encore no Cap. 7, além da Bancada Biotech, Voo da Coruja e Câmera Lagartixa (`📷`).
4. **Envelope 3D & Modo Sol AAA:** ao soprar as velas em `z6_bolo_chefe`, quebre o selo `N • 12/01`, teste o zoom/virada frente-verso do cartão, abra o botão **Modo Sol (AAA)** (`#000000` sobre `#FFFFFF`) e recolha os **7 presentes** na Festa Livre.

---

## 3. Comandos Finais Antes do Deploy Manual

Antes de publicar no GitHub Pages / hospedagem estática:
```powershell
npm run qa
```
Confirme que todas as etapas passaram sem erro:
- Trava da pasta de revisão humana (`guard:test`)
- Compilação `.ink` (`story:compile`)
- Validação anti-*soft-lock* nos 7 capítulos (`story:validate`)
- Linter editorial (`story:lint`)
- TypeScript (`tsc --noEmit`) + `vite build` (PWA offline)
- Integridade WebP (`optimize-media.mjs --check`)
- Orçamento final em `dist/` abaixo de **30 MB (`30.720 KB`)** (`check-budget.mjs`)

> **Lembrete:** o `git push` para `origin/main` foi mantido pausado propositalmente para que você faça esta revisão final com calma antes de enviar para produção. Quando tudo estiver aprovado, basta fazer o `git add`, `git commit` e `git push origin main` manualmente.
