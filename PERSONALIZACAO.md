# Guia de Personalização — *Quando o Mar Acende: 12 de Janeiro*

O jogo está **100% pronto e jogável** com **7 capítulos**, **10 trilhas estéreo 44.1 kHz**, mini-games, batalhas no estilo *Undertale* e cartão 3D com **Modo Sol AAA**. Você pode personalizar falas, piadas internas, o texto do cartão de aniversário ou importar trechos originais de MP3/M4A/WAV das bandas e filmes.

> Para um roteiro passo a passo ainda mais direto de pré-deploy, veja também [`docs/GUIA-REVISAO-E-MUSICAS.md`](./docs/GUIA-REVISAO-E-MUSICAS.md).

---

## 1. Como funciona a Zona Blindada de Roteiro
- Por segurança, a **pasta de revisão humana** é **somente leitura** para agentes de IA (protegida pelo hook `PreToolUse` em `scripts/guard-reviewed-story.mjs`).
- Os rascunhos editáveis pelos scripts e ferramentas ficam em `content/story/drafts/main.ink` e `content/story/drafts/carta-12-jan.json`.
- Quando quiser revisar e congelar suas edições com segurança no terminal, promova os arquivos executando:
  ```powershell
  npm run story:promote
  # ou: pnpm run story:promote
  ```
- Esse comando copia `content/story/drafts/main.ink` e `content/story/drafts/carta-12-jan.json` para a pasta de revisão humana. A partir desse momento, tanto a compilação quanto o linter editorial dão prioridade absoluta aos arquivos promovidos.

---

## 2. Guia de Importação de Áudio Personalizado (10 Trilhas Estéreo)

O jogo já acompanha **10 trilhas estéreo 44.1 kHz** multi-instrumento em `public/assets/audio/`. Se quiser substituir qualquer música por um trecho original de banda, trilha sonora ou gravação própria:

### Passo 1 — Nomeie seu arquivo com o ID exato da faixa
Coloque seu arquivo `.mp3`, `.m4a`, `.wav`, `.ogg` ou `.flac` dentro da pasta **`assets-raw/custom-audio/`** usando exatamente um dos **10 IDs oficiais** abaixo:

| ID do arquivo em `assets-raw/custom-audio/` | Onde toca no jogo |
| :--- | :--- |
| `praia_12jan.mp3` | **Cap. 1** — Praia da Restinga |
| `gahoole_ventos.mp3` | **Cap. 2** — Penhasco de Ga'Hoole |
| `la_push_lullaby_rain.mp3` | **Cap. 3** — Praia de La Push |
| `astra_garrafa_klein.mp3` | **Cap. 4 & Encore** — Palco Guitar Hero #1 (Astra Centauri — *Garrafa de Klein*) |
| `warpaint_undertow_blue.mp3` | **Cap. 4 & Encore** — Palco Guitar Hero #2 (Warpaint — *Undertow / Common Blue*) |
| `lotr_valfenda_caminhos.mp3` | **Cap. 5** — Terra-média: Estrada de Valfenda & Condado (Gandalf e a Sociedade) |
| `verona_belle_epoque.mp3` | **Cap. 6** — Pátio de Verona (Belle Époque) |
| `pier_jam_pelas_maos.mp3` | **Cap. 7 & Encore** — Píer Estrelado & Palco Guitar Hero #3 (*Pelas Minhas Mãos*) |
| `battle_quorum_groove.mp3` | **Batalhas em Turnos** — Duelos de Twilight, Maré Bioluminescente, Gandalf, Verona e Molly |
| `mare_respiro.mp3` | **Final** — Descompressão após soprar as velas & Envelope 3D |

### Passo 2 — Execute a importação automática
```powershell
npm run audio:import
# ou: pnpm run audio:import
```
O script `scripts/import-custom-audio.mjs` usa o `ffmpeg` / `ffprobe` para:
1. Limitar o trecho a até **90 segundos** e normalizar o volume com **`loudnorm=I=-16:TP=-1.5:LRA=11`**.
2. Converter para **AAC estéreo 44.1 kHz a 112 kbps** (`+faststart`) em `public/assets/audio/<id>.m4a`.
3. Medir a duração exata e **ressincronizar automaticamente o *beatmap* do Guitar Hero** (caso a faixa seja uma das 3 músicas jogáveis no palco) em `public/assets/audio/tracks.json`.

### Passo 3 — Valide o orçamento offline (< 30 MB)
```powershell
npm run qa
# ou: pnpm run qa
```
O `scripts/check-budget.mjs` garante que o pacote final `dist/` permaneça dentro do teto rígido de CI (**30.720 KB / 30 MB**, com meta ideal até **24.576 KB / 24 MB**).

---

## 3. Roteiro de Revisão do Usuário (Arte, Roteiro & Carta)

### A) Roteiro dos 7 Capítulos (`content/story/drafts/main.ink`)
Principais *knots* para conferir ou personalizar:
- **Cap. 1 — Praia da Restinga:** `=== prologo_12jan ===`, `=== z1_canga_convite ===`, `=== z1_bancada_biotech ===`, `=== z1_soren_intro ===`, `=== z1_rowlet ===`, `=== z1_pikachu ===`, `=== z1_eevee ===`.
- **Cap. 2 — Penhasco de Ga'Hoole:** `=== zona2_entrada ===`, `=== z2_ezylryb ===`, `=== z2_twilight_owl ===`, `=== z2_rampa_voo ===`.
- **Cap. 3 — La Push:** `=== zona3_entrada ===`, `=== z3_treaty_line ===`, `=== z3_edward ===`, `=== z3_alice ===`, `=== z3_jacob ===`, `=== z3_bella ===`, `=== z3_charlie ===`, `=== z3_lagartixa ===`, `=== z3_mare_apagada ===`.
- **Cap. 4 — Cidade Baixa (Palco):** `=== zona4_entrada ===`, `=== z4_alvaro ===`, `=== z4_isabela ===`, `=== z4_emily ===`, `=== z4_jennylee ===`, `=== z4_theresa ===`, `=== z4_stella ===`, `=== z4_palco_guitar_hero ===`.
- **Cap. 5 — Terra-média (Gandalf e a Sociedade):** `=== zona_lotr_entrada ===`, `=== z_lotr_gandalf ===`, `=== z_lotr_gandalf_batalha ===`, `=== z_lotr_frodo ===`, `=== z_lotr_sam ===`, `=== z_lotr_aragorn ===`, `=== z_lotr_legolas_gimli ===`, `=== z_lotr_enigma_durin ===`.
- **Cap. 6 — Verona:** `=== zona5_entrada ===`, `=== z5_julieta ===`, `=== z5_romeu ===`, `=== z5_mercuccio ===`, `=== z5_encontro_sacada ===`.
- **Cap. 7 — Píer Estrelado & Festa Livre:** `=== zona6_entrada ===`, `=== z6_bruno ===`, `=== z6_molly ===`, `=== z6_bolo_chefe ===`, `=== z6_crossover_lotr ===`, `=== z6_frodo_sam_bichinhos ===`, `=== z6_palco_encore ===`, `=== festa_presente_1 ===` até `=== festa_presente_7 ===`.

> Dica: respeite o limite máximo de **135 caracteres visíveis por linha de diálogo** para manter os balões confortáveis na tela retrato mobile.

### B) Cartão Belle Époque & Modo Sol AAA (`content/story/drafts/carta-12-jan.json`)
- Edite `sealLabel`, `front` (`crest`, `title`, `subtitle`, `badge`) e `back` (`salutation`, `paragraphs`, `closing`, `signature`, `ps`).
- Tanto o cartão 3D quanto o modal **Modo Sol (AAA)** (`#000000` sobre `#FFFFFF`) leem diretamente desse JSON.
- Após editar os rascunhos, rode `npm run story:promote` para gravar sua versão final na pasta de revisão humana.

### C) Inspeção Visual dos Assets (`public/assets/`)
Antes do deploy, vale conferir visualmente os arquivos gerados em:
- `public/assets/cutscenes/` — Cenas de abertura de cada capítulo (incluindo `cap_lotr_terra_media.webp`).
- `public/assets/portraits/` — Retratos individuais `64×64` sombreados de cada personagem e expressão.
- `public/assets/keepsakes/` — Ilustrações dos 7 presentes (`gift_1.webp`..`gift_7.webp`) e 7 fotos da Câmera Lagartixa (`photo_1.webp`..`photo_7.webp`).
- `public/assets/sprites/` — Atlas de personagens (`characters_atlas.webp`), tilesets (`tileset_floor.webp`, `tileset_props.webp`) e cena inicial (`title_desk_sheet.webp`).

---

## 4. Validação Completa Antes de Publicar
Execute no terminal:
```powershell
npm run qa
```
O comando verifica automaticamente:
1. Blindagem da pasta de revisão humana (`guard:test`).
2. Compilação `.ink` para `src/generated/story.ink.json` (`story:compile`).
3. Grafo anti-*soft-lock* de todos os **7 capítulos** e ramificações de 1º/2º nível (`story:validate`).
4. Linter editorial: zero termos proibidos e falas `<= 135` caracteres visíveis (`story:lint`).
5. TypeScript (`tsc --noEmit`) + build PWA offline (`vite build`).
6. Integridade Pixel Art HD (`<= 256` cores, alfa binário em sprites, `64×64` em retratos via `optimize-media.mjs --check`).
7. Orçamento final em `dist/` abaixo de **30 MB (`30.720 KB`)** (`check-budget.mjs`).
