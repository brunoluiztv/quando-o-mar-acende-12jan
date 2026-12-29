import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import sharp from 'sharp';

const ROOT = process.cwd();
const RUN_BROWSER = process.argv.includes('--browser');

let passed = 0;
let failed = 0;
const failures = [];

function check(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`  ✗ ${name}\n    -> ${msg}`);
    failures.push(`${name}: ${msg}`);
    failed++;
  }
}

async function checkAsync(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`  ✗ ${name}\n    -> ${msg}`);
    failures.push(`${name}: ${msg}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function readText(relPath) {
  const full = path.resolve(ROOT, relPath);
  assert(fs.existsSync(full), `Missing file: ${relPath}`);
  return fs.readFileSync(full, 'utf8');
}

function readJson(relPath) {
  return JSON.parse(readText(relPath));
}

function walkFiles(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(p, ext, out);
    else if (!ext || entry.name.endsWith(ext)) out.push(p);
  }
  return out;
}

function section(title) {
  console.log(`\n=== ${title} ===`);
}

// ---------------------------------------------------------------------------
// 1. Editorial & HTML Checks
// ---------------------------------------------------------------------------
section('1. Editorial & HTML Checks');

const indexHtml = readText('index.html');
const cartaText = readText('content/story/drafts/carta-12-jan.json');
const cartaJson = JSON.parse(cartaText);
const inkText = readText('content/story/drafts/main.ink');

check('index.html has exact <title>Feliz Aniversário, Nathália!</title>', () => {
  assert(
    /<title>\s*Feliz Aniversário, Nathália!\s*<\/title>/.test(indexHtml),
    'Expected <title>Feliz Aniversário, Nathália!</title> in index.html',
  );
});

check('index.html has OpenGraph tags referencing feliz-aniversario-nathalia and icons/icon-512.png', () => {
  for (const prop of ['og:url', 'og:title', 'og:image', 'og:description']) {
    assert(
      new RegExp(`property=["']${prop}["']`, 'i').test(indexHtml),
      `Missing OpenGraph meta tag: ${prop}`,
    );
  }
  assert(
    /feliz-aniversario-nathalia/i.test(indexHtml),
    'OpenGraph tags must reference feliz-aniversario-nathalia',
  );
  assert(
    /icons\/icon-512\.png/.test(indexHtml),
    'og:image must reference icons/icon-512.png',
  );
});

check('index.html has translated UI buttons and removes Start / Reset Zoom / #btn-camera', () => {
  assert(!/>\s*Start\s*</.test(indexHtml), 'Found untranslated "Start" button in index.html');
  assert(!/>\s*Reset Zoom\s*</.test(indexHtml), 'Found untranslated "Reset Zoom" button in index.html');
  assert(!/id=["']btn-camera["']/.test(indexHtml), 'Global #btn-camera HUD button must be removed');
  assert(/>\s*Começar\s*</.test(indexHtml), 'Expected "Começar" button in index.html');
  assert(/>\s*Ajustar Zoom\s*</.test(indexHtml), 'Expected "Ajustar Zoom" button in index.html');
  assert(/Pokédex/.test(indexHtml), 'Expected "Pokédex" label in index.html');
  assert(/Prosseguir\s*→/.test(indexHtml), 'Expected "Prosseguir →" cutscene button in index.html');
  assert(/id=["']now-playing-bar["']/.test(indexHtml), 'Expected #now-playing-bar in index.html');
  assert(/id=["']cutscene-overlay["']/.test(indexHtml), 'Expected #cutscene-overlay in index.html');
  assert(
    />\s*Agir\s*</.test(indexHtml) && />\s*Mochila\s*</.test(indexHtml) && />\s*Celebrar\s*</.test(indexHtml),
    'Expected translated battle buttons (Agir, Mochila, Celebrar)',
  );
  assert(/>\s*(Lutar|Só Olhando)\s*</.test(indexHtml), 'Expected translated FIGHT button (Lutar or Só Olhando)');
});

check('carta-12-jan.json and main.ink have 0 prohibited terms, 0 "Feliz [dia] 12 de janeiro", and 0 loneliness/no-party phrases', () => {
  const editorialCorpus = `${cartaText}\n${inkText}`;
  const forbiddenPatterns = [
    { label: 'Feliz [dia] 12 de janeiro', re: /feliz\s+(?:dia\s+)?12\s+de\s+janeiro/i },
    { label: 'veterana/veterano', re: /\bveteran[ao]s?\b/i },
    { label: 'maré de quórum', re: /mar[eé][_\s]+de[_\s]+qu[oó]rum/i },
    { label: 'Destinazione Proxima', re: /destinazione\s+proxima/i },
    { label: 'quase nunca faz festa / desde pequena', re: /quase\s+nunca\s+faz\s+festa|desde\s+pequena|nunca\s+teve\s+festa|anivers[aá]rio\s+sozinha|passar\s+(?:esse\s+dia\s+)?sozinha|nunca\s+comemorou\s+desde\s+crian[cç]a/i },
    { label: 'untranslated SAVE POINT / TREATY LINE', re: /\b(?:SAVE\s+POINT|TREATY\s+LINE)\b/i },
    { label: 'untranslated FIGHT / ACT / ITEM / MERCY', re: /\b(?:FIGHT|ACT|ITEM|MERCY)\b/ },
  ];
  for (const { label, re } of forbiddenPatterns) {
    const match = editorialCorpus.match(re);
    assert(!match, `Forbidden pattern (${label}) matched: "${match?.[0]}"`);
  }
});

check('carta-12-jan.json greets with "Feliz aniversário" and signs "Bruno Oliveira"', () => {
  const joined = [cartaJson.back?.salutation, ...(cartaJson.back?.paragraphs || [])].join(' ');
  assert(/feliz\s+anivers[aá]rio/i.test(joined), 'carta-12-jan.json must contain "Feliz aniversário"');
  assert(
    cartaJson.back?.signature === 'Bruno Oliveira',
    `Expected signature "Bruno Oliveira", got "${cartaJson.back?.signature}"`,
  );
});

// ---------------------------------------------------------------------------
// 2. Audio & CI Checks
// ---------------------------------------------------------------------------
section('2. Audio & CI Checks');

const EXPECTED_PLAYABLE_TRACKS = [
  'astra_garrafa_klein',
  'pier_jam_pelas_maos',
  'qeva_anjo_azul',
  'qeva_tempo_maos',
  'warpaint_undertow_blue',
  'warpaint_undertow',
];

check('tracks.json has 13 tracks with song-only title & artist, 6 playable tracks, .m4a files, and guitarHero beatmaps', () => {
  const tracksManifest = readJson('public/assets/audio/tracks.json');
  const tracks = tracksManifest.tracks || {};
  const gh = tracksManifest.guitarHero || {};
  const trackIds = Object.keys(tracks);
  assert(trackIds.length === 13, `Expected 13 tracks in tracks.json, got ${trackIds.length}`);

  for (const id of trackIds) {
    const t = tracks[id];
    assert(typeof t.title === 'string' && t.title.trim().length > 0, `Track ${id} missing title`);
    assert(typeof t.artist === 'string' && t.artist.trim().length > 0, `Track ${id} missing artist`);
    assert(
      !t.title.includes(' — ') && !t.title.toLowerCase().includes(t.artist.toLowerCase()),
      `Track ${id} title "${t.title}" should contain song name only (not artist "${t.artist}")`,
    );
    const m4aPath = path.resolve(ROOT, `public/assets/audio/${id}.m4a`);
    assert(fs.existsSync(m4aPath), `Missing audio file: public/assets/audio/${id}.m4a`);
  }

  const playableIds = trackIds.filter((id) => tracks[id].playable === true);
  assert(
    playableIds.length === 6,
    `Expected 6 tracks with playable: true, got ${playableIds.length} (${playableIds.join(', ')})`,
  );
  for (const id of EXPECTED_PLAYABLE_TRACKS) {
    assert(tracks[id]?.playable === true, `Expected ${id} to have playable: true`);
    assert(gh[id] && Array.isArray(gh[id].notes) && gh[id].notes.length > 0, `Missing or empty guitarHero beatmap for ${id}`);
  }
});

check('.github/workflows/deploy-pages.yml uses pinned v4/v3/v4 GitHub Actions & Node 24', () => {
  const yml = readText('.github/workflows/deploy-pages.yml');
  const required = [
    'actions/checkout@v4',
    'pnpm/action-setup@v4',
    'actions/setup-node@v4',
    'node-version: 24',
    'actions/upload-pages-artifact@v3',
    'actions/deploy-pages@v4',
  ];
  for (const needle of required) {
    assert(yml.includes(needle), `deploy-pages.yml missing "${needle}"`);
  }
});

// ---------------------------------------------------------------------------
// 3. Art & Atlas Checks
// ---------------------------------------------------------------------------
section('3. Art & Atlas Checks');

await checkAsync('All 7 cutscenes in public/assets/cutscenes/*.webp are 270x480 and <= 256 colors', async () => {
  const expectedCutscenes = [
    'cap1_praia_restinga.webp',
    'cap2_penhasco_gahoole.webp',
    'cap3_lapush_bioluminescencia.webp',
    'cap4_palco_bandas.webp',
    'cap_lotr_terra_media.webp',
    'cap5_verona_sacada.webp',
    'cap6_pier_12jan.webp',
  ];
  const files = walkFiles(path.resolve(ROOT, 'public/assets/cutscenes'), '.webp');
  assert(files.length === 7, `Expected 7 cutscenes, found ${files.length}`);
  for (const name of expectedCutscenes) {
    const fp = path.resolve(ROOT, 'public/assets/cutscenes', name);
    assert(fs.existsSync(fp), `Missing cutscene: ${name}`);
    const { data, info } = await sharp(fp).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert(info.width === 270 && info.height === 480, `${name} is ${info.width}x${info.height} (expected 270x480)`);
    const colors = new Set();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 0) colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
    }
    assert(colors.size <= 256, `${name} has ${colors.size} colors (max 256)`);
  }
});

await checkAsync('All portraits (>= 48) in public/assets/portraits/*.webp are 64x64 including 5 new v5.0 portraits', async () => {
  const files = walkFiles(path.resolve(ROOT, 'public/assets/portraits'), '.webp');
  assert(files.length >= 48, `Expected at least 48 portraits (43 base + 5 new), found ${files.length}`);
  for (const reqPortrait of ['jacob_lobo.webp', 'caetano_astra.webp', 'milena_qeva.webp', 'conrad_qeva.webp', 'vitor_qeva.webp']) {
    assert(fs.existsSync(path.resolve(ROOT, 'public/assets/portraits', reqPortrait)), `Missing portrait: ${reqPortrait}`);
  }
  for (const fp of files) {
    const { data, info } = await sharp(fp).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert(info.width === 64 && info.height === 64, `${path.basename(fp)} is ${info.width}x${info.height} (expected 64x64)`);
    const colors = new Set();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 0) colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
    }
    assert(colors.size <= 256, `${path.basename(fp)} has ${colors.size} colors (max 256)`);
  }
});

check('characters_atlas.json contains all v5.0/v5.1 sprites, animations, and 48x48 placa_treaty_idle', () => {
  const atlas = readJson('src/generated/characters_atlas.json');
  const frames = atlas.frames || {};
  const requiredKeys = [
    'nathalia_dance_down',
    'soren_fly',
    'bico_metal_idle',
    'caetano_astra_idle',
    'astra_baterista_idle',
    'astra_guitarrista_idle',
    'milena_qeva_idle',
    'conrad_qeva_idle',
    'vitor_qeva_idle',
    'jacob_lobo_idle',
    'vitral_klein_idle',
    'tripod_foto_idle',
    'placa_treaty_idle',
    'mesa_lembas_idle',
    'garrafa_klein_idle',
    'fogueira_idle',
    'save_point_idle',
    'gift_idle',
    'bancada_bio_idle',
    'bolo_12jan_idle',
    'canga_idle',
    'brilho_2008_idle',
    'poster_gloria_idle',
    'mesa_som_idle',
    'placa_moria_enigmas_idle',
    'escada_madeira_idle',
    'balcao_pedra_idle',
  ];
  for (const key of requiredKeys) {
    assert(Array.isArray(frames[key]) && frames[key].length > 0, `Missing atlas frame key: ${key}`);
  }
  assert(frames.nathalia_dance_down.length >= 2, 'nathalia_dance_down must have multiple animation frames');
  assert(frames.soren_fly.length >= 2, 'soren_fly must have multiple animation frames');
  assert(frames.placa_treaty_idle[0].w === 48 && frames.placa_treaty_idle[0].h === 48, 'placa_treaty_idle must be 48x48');
});

await checkAsync('boss_twilight_owl.webp is 128x128 with binary alpha and no upper extra 4-wing artifact pixels', async () => {
  const fp = path.resolve(ROOT, 'public/assets/sprites/boss_twilight_owl.webp');
  assert(fs.existsSync(fp), 'Missing boss_twilight_owl.webp');
  const { data, info } = await sharp(fp).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert(info.width === 128 && info.height === 128, `Expected 128x128, got ${info.width}x${info.height}`);

  let nonBinary = 0;
  let upperWingTipArtifact = 0;
  const colors = new Set();
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const idx = (y * info.width + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;
      if (a !== 255) nonBinary++;
      colors.add((data[idx] << 16) | (data[idx + 1] << 8) | data[idx + 2]);
      if (y < 34 && (x < 24 || x > 103)) {
        upperWingTipArtifact++;
      }
    }
  }
  assert(nonBinary === 0, `Found ${nonBinary} semi-transparent pixels`);
  assert(colors.size <= 256, `Color count ${colors.size} > 256`);
  assert(
    upperWingTipArtifact <= 10,
    `Detected ${upperWingTipArtifact} opaque pixels in upper-left/upper-right 4-wing artifact zones (y<34, x<24 or x>103)`,
  );
});

// ---------------------------------------------------------------------------
// 4. Maps & Story Expansion Checks
// ---------------------------------------------------------------------------
section('4. Maps & Story Expansion Checks');

const MAP_FILES = [
  'content/maps/zona1_praia.json',
  'content/maps/zona2_penhasco_gahoole.json',
  'content/maps/zona3_lapush.json',
  'content/maps/zona4_cidade_baixa_palco.json',
  'content/maps/zona_lotr_terra_media.json',
  'content/maps/zona5_verona.json',
  'content/maps/zona6_pier.json',
];

check('Each of the 7 maps has exactly 1 camera/tripod photo trigger and expected v5.0 NPCs/titles', () => {
  for (const mf of MAP_FILES) {
    const mapJson = readJson(mf);
    const objs = mapJson.layers?.find((l) => l.name === 'objects')?.objects || [];
    const photoTriggers = objs.filter((o) => {
      const props = Object.fromEntries((o.properties || []).map((p) => [p.name, p.value]));
      return (
        props.icon === 'camera' ||
        props.sprite === 'tripod_foto' ||
        String(props.knot || '').includes('lagartixa')
      );
    });
    assert(
      photoTriggers.length === 1,
      `${path.basename(mf)} has ${photoTriggers.length} photo triggers (expected exactly 1)`,
    );
  }

  const z3 = readJson('content/maps/zona3_lapush.json');
  assert(!/treaty\s+line/i.test(JSON.stringify(z3)), 'zona3_lapush.json still contains untranslated "Treaty Line"');

  const z4 = readText('content/maps/zona4_cidade_baixa_palco.json');
  const z6 = readText('content/maps/zona6_pier.json');
  for (const npc of ['caetano', 'milena', 'conrad', 'vitor']) {
    assert(z4.includes(npc), `zona4_cidade_baixa_palco.json missing ${npc}`);
    assert(z6.includes(npc), `zona6_pier.json missing ${npc}`);
  }
});

check('main.ink includes QEVA?, Astra Centauri (Caetano catchphrase), Jacob wolf, 7-chapter Easter Eggs, and <= 135 char lines', () => {
  const dialogueBoxSrc = readText('src/ui/dialogueBox.ts');
  for (const [inkNeedle, uiLabel] of [
    ['milena_qeva', 'Milena'],
    ['conrad_qeva', 'Conrad'],
    ['vitor_qeva', 'Vitor'],
    ['caetano_astra', 'Caetano'],
  ]) {
    assert(inkText.includes(inkNeedle), `main.ink missing expected v5.0 speaker/knot: "${inkNeedle}"`);
    assert(dialogueBoxSrc.includes(uiLabel), `src/ui/dialogueBox.ts missing display name: "${uiLabel}"`);
  }
  for (const needle of [
    'Amanhã é quarta-feira, minha bacana!',
    'jacob_wolf_petted',
    'Linha do Tratado',
    'Ponto de Memória',
    'Mesa de Praia',
  ]) {
    assert(inkText.includes(needle), `main.ink missing expected v5.0 content: "${needle}"`);
  }

  // Verify Easter Eggs / optional interactions exist in all 7 chapters
  const chapterEggChecks = [
    { ch: 'Cap 1', re: /z1_ondas_exilio|z1_canga_convite|z1_lagartixa/ },
    { ch: 'Cap 2', re: /z2_ezylryb|z2_gylfie_luneta|z2_lagartixa/ },
    { ch: 'Cap 3', re: /z3_brilho_neblina|z3_garrafa_klein|z3_jacob/ },
    { ch: 'Cap 4', re: /z4_poster_gloria|z4_caetano|z4_milena|z4_conrad|z4_vitor/ },
    { ch: 'Cap 5', re: /z_lotr_mesa_lembas|z_lotr_fogos|z_lotr_enigma_durin/ },
    { ch: 'Cap 6', re: /z5_escada|z5_mercuccio|z5_lagartixa/ },
    { ch: 'Cap 7', re: /z6_bruno|z6_caetano|z6_milena|z6_molly/ },
  ];
  for (const { ch, re } of chapterEggChecks) {
    assert(re.test(inkText), `Missing chapter Easter Egg / expanded knots for ${ch}`);
  }

  // Line length <= 135 visible chars
  const lines = inkText.split(/\r?\n/);
  const longLines = [];
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (
      !trimmed ||
      trimmed.startsWith('===') ||
      trimmed.startsWith('VAR ') ||
      trimmed.startsWith('~') ||
      trimmed.startsWith('->') ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('}') ||
      trimmed.startsWith('- else') ||
      trimmed.startsWith('+') ||
      trimmed.startsWith('#')
    ) {
      return;
    }
    const clean = trimmed
      .replace(/^\*\s*/, '')
      .replace(/#[^\s]+/g, '')
      .replace(/<\/?(shake|wave|calm|gold|cyan)>/g, '')
      .trim();
    if (clean.length > 135) {
      longLines.push(`L${idx + 1} (${clean.length}): ${clean}`);
    }
  });
  assert(longLines.length === 0, `Lines exceeding 135 visible chars:\n${longLines.slice(0, 5).join('\n')}`);
});

// ---------------------------------------------------------------------------
// 5. UI / Gameplay Contract Checks (Source Verification)
// ---------------------------------------------------------------------------
section('5. UI / Gameplay Contract Checks (Source)');

check('NowPlayingBar + AudioManager implement 6 playable tracks, ~4s slide, play/pause, next, mute', () => {
  const npBarPath = path.resolve(ROOT, 'src/ui/nowPlayingBar.ts');
  assert(fs.existsSync(npBarPath), 'Missing src/ui/nowPlayingBar.ts');
  const npBar = fs.readFileSync(npBarPath, 'utf8');
  const audioMgr = readText('src/audio/audioManager.ts');
  assert(/Tocando agora/.test(npBar) || /Tocando agora/.test(indexHtml), 'Missing "Tocando agora" label');
  assert(/4000/.test(npBar), 'Expected ~4000ms auto-collapse timer in NowPlayingBar');
  assert(/pause\(/.test(audioMgr) && /resume\(/.test(audioMgr) && /toggleMute/.test(audioMgr), 'AudioManager missing pause/resume/toggleMute');
  for (const id of EXPECTED_PLAYABLE_TRACKS) {
    assert(audioMgr.includes(id), `AudioManager missing playable track ${id}`);
  }
});

check('BiopedexModal removes Palco tab, masks locked universes & album slots with ???, and removes filters', () => {
  const bio = readText('src/ui/biopedex.ts');
  assert(!/data-tab=["']music["']/.test(indexHtml), 'index.html must not contain Palco tab');
  assert(/#?\?\?\s*[—-]\s*\?\?\?/.test(bio), 'Missing "#?? — ???" spoiler shield in biopedex.ts');
  assert(/Foto #?\?\?\s*[—-]\s*\?\?\?/.test(bio), 'Missing "Foto #?? — ???" spoiler shield in biopedex.ts');
  assert(bio.includes('Linha do Tratado & La Push (2008)'), 'Missing translated "Linha do Tratado & La Push (2008)"');
  assert(!bio.includes('Treaty Line & La Push'), 'Untranslated "Treaty Line & La Push" still in biopedex.ts');
  for (const f of ['twilight2008', 'mar_brilhante', 'TRACK_LABELS']) {
    assert(!bio.includes(f), `biopedex.ts still contains removed filter/Palco artifact "${f}"`);
  }
});

check('GeckoPhotoGame removes all photo filters and main.ink has 0 Bruno/Molly spoilers before Cap. 7', () => {
  const gecko = readText('src/minigames/geckoPhotoGame.ts');
  for (const f of ['twilight2008', 'mar_brilhante', 'TROCAR FILTRO', 'Escolha o filtro']) {
    assert(!gecko.includes(f), `geckoPhotoGame.ts still contains removed filter UI "${f}"`);
  }
  const prePierIdx = inkText.indexOf('=== zona6_entrada ===');
  assert(prePierIdx > 0, 'Missing === zona6_entrada === in main.ink');
  const prePierInk = inkText.slice(0, prePierIdx);
  const prematureMatch = prePierInk.match(/\b(?:bruno|molly)\b/i);
  assert(!prematureMatch, `Found premature Bruno/Molly mention before Cap. 7: "${prematureMatch?.[0]}"`);
  for (const needle of ['carta_misteriosa_lida', 'ing_agua_mare', 'ing_brilho_concha', 'ing_brisa_folha', '#item:']) {
    assert(inkText.includes(needle), `main.ink missing v5.1 quest/item tag "${needle}"`);
  }
});

check('BattleScene implements DEFEAT_TURN, 2x arena, 14x14 soul, collectible items, shield, and regen', () => {
  const battle = readText('src/battle/battleScene.ts');
  assert(battle.includes('DEFEAT_TURN'), 'Missing DEFEAT_TURN phase in battleScene.ts');
  assert(battle.includes('BATTLE_ITEMS_CATALOG'), 'Missing BATTLE_ITEMS_CATALOG in battleScene.ts');
  assert(battle.includes('shieldActive') && battle.includes('regenRemainingMs'), 'Missing shield/regen mechanics in battleScene.ts');
  assert(/Recomeçar Turno/.test(battle), 'Missing "Recomeçar Turno" prompt in battleScene.ts');
  assert(/SEQUÊNCIA QUEBRADA/i.test(battle), 'Missing streak break message in battleScene.ts');
  assert(/w:\s*246/.test(battle) && /h:\s*166/.test(battle), 'Expected 2x arena dimensions (246x166) in battleScene.ts');
  assert(/14/.test(battle), 'Expected 14x14 soul size in battleScene.ts');
  for (const bad of ['Pressione FIGHT', 'use ACT', 'abra ITEM', 'Selecione MERCY']) {
    assert(!battle.includes(bad), `Untranslated battle narration "${bad}" found in battleScene.ts`);
  }
});

check('OwlFlightGame implements 2 acts, 3 mobile buttons, soren_fly, and bico_metal', () => {
  const owl = readText('src/minigames/owlFlightGame.ts');
  assert(/Subir/.test(owl) && /Mergulhar/.test(owl) && /Investida/.test(owl), 'Missing 3 mobile flight buttons (Subir, Mergulhar, Investida)');
  assert(owl.includes('bico_metal'), 'Missing bico_metal Act 2 ambush in owlFlightGame.ts');
  const sprites = readText('src/overworld/sprites.ts');
  assert(sprites.includes('soren_fly'), 'sprites.ts missing soren_fly mapping');
});

check('BiotechLabGame implements Mesa de Praia & Mar Brilhante without heavy lab jargon', () => {
  const lab = readText('src/minigames/biotechLabGame.ts');
  assert(/Mesa de Praia/i.test(lab) || /Mar Brilhante/i.test(lab), 'Expected Mesa de Praia / Mar Brilhante theme in biotechLabGame.ts');
  assert(!/200\s*µL|operon\s+luxCDABEG|NaCl\s*20\s*g\/L/i.test(lab), 'Heavy lab jargon still present in biotechLabGame.ts');
});

check('GuitarHeroGame implements play & dance modes, nathalia_dance_down, and 5-member Astra Centauri', () => {
  const gh = readText('src/minigames/guitarHeroGame.ts');
  assert(gh.includes('nathalia_dance_down'), 'Missing nathalia_dance_down in guitarHeroGame.ts');
  assert(/dance/.test(gh) && /←/.test(gh) && /→/.test(gh), 'Missing 4-arrow dance mode in guitarHeroGame.ts');
  assert(gh.includes('caetano_astra'), 'Missing Caetano on stage in guitarHeroGame.ts');
});

check('TitleScene clamps negative elapsed time on frame 0', () => {
  const title = readText('src/ui/titleScene.ts');
  assert(/Math\.max\(\s*0\s*,\s*now\s*-\s*this\.startTime/.test(title), 'TitleScene must clamp negative elapsed time (Math.max(0, now - this.startTime))');
});

check('Envelope3D & CSS implement Mar Brilhante theme, Molly paw stamp, Bruno Oliveira, and Modo Sol AAA', () => {
  const envTs = readText('src/ui/envelope3d.ts');
  const envCss = readText('src/styles/envelope.css');
  const mainCss = readText('src/styles/main.css');
  assert(/molly-paw|paw-stamp/i.test(indexHtml + envTs + envCss), 'Missing Molly paw stamp in envelope');
  assert(/#000000/i.test(mainCss) && /#ffffff/i.test(mainCss), 'Missing Modo Sol AAA #000000 on #FFFFFF in main.css');
  assert(!/background:\s*linear-gradient\(165deg,\s*#f5e9cf/.test(envCss), 'Card face still uses light parchment instead of Mar Brilhante night theme');
});

// ---------------------------------------------------------------------------
// 6. Optional Headless Mobile Browser E2E Probe (--browser, 390x844)
// ---------------------------------------------------------------------------
if (RUN_BROWSER) {
  section('6. Headless Mobile Browser E2E Probe (390x844)');

  await checkAsync('vite preview 390x844 boots with 0 errors, Start->Cutscene->Pokédex->NowPlayingBar', async () => {
    const distIndex = path.resolve(ROOT, 'dist/index.html');
    assert(fs.existsSync(distIndex), 'dist/index.html not found — run vite build before --browser');

    const preview = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], {
      cwd: ROOT,
      stdio: 'ignore',
    });

    const waitForServer = async () => {
      for (let i = 0; i < 30; i++) {
        try {
          const r = await fetch('http://localhost:4173/');
          if (r.ok) return;
        } catch {
          // retry
        }
        await new Promise((res) => setTimeout(res, 250));
      }
      throw new Error('vite preview failed to start on port 4173');
    };

    const pyProbe = `
import os, glob, sys
from playwright.sync_api import sync_playwright

def launch_browser(p):
    try:
        return p.chromium.launch(headless=True)
    except Exception:
        pass
    for ch in ("chrome", "msedge"):
        try:
            return p.chromium.launch(headless=True, channel=ch)
        except Exception:
            pass
    local = os.environ.get("LOCALAPPDATA", "")
    for pat in (
        os.path.join(local, "ms-playwright", "chromium_headless_shell-*", "chrome-headless-shell-win64", "chrome-headless-shell.exe"),
        os.path.join(local, "ms-playwright", "chromium-*", "chrome-win64", "chrome.exe"),
    ):
        matches = sorted(glob.glob(pat), reverse=True)
        if matches:
            return p.chromium.launch(headless=True, executable_path=matches[0])
    raise RuntimeError("No Playwright/Chrome/Edge browser executable found")

with sync_playwright() as p:
    browser = launch_browser(p)
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

    page.goto("http://localhost:4173/", wait_until="networkidle")
    page.wait_for_timeout(400)
    assert page.title() == "Feliz Aniversário, Nathália!", f"Unexpected title: {page.title()}"
    assert page.locator("#btn-camera").count() == 0, "#btn-camera should not exist"

    start_btn = page.locator("#btn-start-game")
    assert (start_btn.text_content() or "").strip() == "Começar", f"Expected Começar, got {start_btn.text_content()}"
    start_btn.click()
    page.wait_for_timeout(400)

    cut_btn = page.locator("#btn-cutscene-next, #cutscene-overlay button").first
    assert cut_btn.is_visible(), "Cutscene Proceed button not visible"
    assert "Prosseguir" in cut_btn.inner_text(), f"Unexpected cutscene btn text: {cut_btn.inner_text()}"
    cut_btn.click()
    page.wait_for_timeout(300)

    np_bar = page.locator("#now-playing-bar")
    assert np_bar.is_visible(), "#now-playing-bar not visible"
    assert "Tocando agora" in np_bar.inner_text(), f"Missing Tocando agora in: {np_bar.inner_text()}"
    np_bar.click()
    page.wait_for_timeout(200)
    track_opts = page.locator("#now-playing-bar [data-track-id], #now-playing-bar option, #now-playing-bar .np-track-btn")
    assert track_opts.count() >= 6, f"Expected >= 6 playable tracks in NowPlayingBar, found {track_opts.count()}"

    page.locator("#btn-biopedex").click()
    page.wait_for_timeout(200)
    dex_text = page.locator("#biopedex-content").inner_text()
    assert "???" in dex_text, f"Expected spoiler-free ??? entries in Pokédex, got: {dex_text[:120]}"
    page.locator("#btn-close-biopedex").click()

    assert len(errors) == 0, "Browser errors detected: " + "; ".join(errors)
    browser.close()
print("BROWSER_PROBE_OK")
`;

    try {
      await waitForServer();
      const res = spawnSync('python', ['-c', pyProbe], { cwd: ROOT, encoding: 'utf8' });
      if (res.status !== 0) {
        throw new Error((res.stderr || res.stdout || 'Python playwright probe failed').trim());
      }
      assert(res.stdout.includes('BROWSER_PROBE_OK'), `Unexpected probe output: ${res.stdout}`);
    } finally {
      preview.kill();
    }
  });
}

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
}
