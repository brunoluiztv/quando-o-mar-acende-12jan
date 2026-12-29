import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`  ✗ ${name}\n    -> ${msg}`);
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
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function readText(rel) {
  return fs.readFileSync(path.resolve(ROOT, rel), 'utf8');
}

function readJson(rel) {
  return JSON.parse(readText(rel));
}

console.log('\n=== Gate 2 Challenger Regression Suite ===');

// 1. BattleScene: DEFEAT_TURN ordering & reachable HP damage after Cap. 3
check('BattleScene checks hp <= 0 (DEFEAT_TURN) before DODGE phaseTimerMs <= 0', () => {
  const src = readText('src/battle/battleScene.ts');
  const hpIdx = src.indexOf('if (this.hp <= 0)');
  const timerIdx = src.lastIndexOf('this.phaseTimerMs -= dtMs;');
  assert(hpIdx !== -1 && timerIdx !== -1 && hpIdx < timerIdx, 'hp <= 0 check must precede DODGE phaseTimerMs -= dtMs');
});

check('BattleScene allows hostile damage projectiles even when bioluminescent or hp <= 4', () => {
  const src = readText('src/battle/battleScene.ts');
  // Bug: `const isHeal = bioluminescent || this.hp <= 4 || Math.random() < 0.22;` forces 100% of projectiles in Cap 5/6/7 (where bioprocess_solve=true) to heal!
  assert(
    !/const\s+isHeal\s*=\s*bioluminescent\s*\|\|\s*this\.hp\s*<=\s*4/.test(src),
    'Unconditional `bioluminescent || this.hp <= 4` makes 100% of projectiles heal in Cap 5/6/7 and blocks 0 HP DEFEAT_TURN',
  );
});

// 2. Canvas pointer mapping with object-fit: contain letterboxing
check('main.ts accounts for object-fit: contain aspect-ratio letterboxing in canvas pointer coordinates', () => {
  const src = readText('src/main.ts');
  // Naive `((e.clientX - rect.left) / rect.width) * VIEW_W` shifts taps by up to 26.5 logical px on 390x844
  const usesContainMath =
    /Math\.min\(\s*rect\.width\s*\/\s*VIEW_W\s*,\s*rect\.height\s*\/\s*VIEW_H\s*\)/.test(src) ||
    /toLogicalCanvasCoords|clientToLogical/.test(src);
  assert(
    usesContainMath,
    'main.ts uses raw rect.width/rect.height without object-fit: contain aspect ratio compensation (breaks taps on PULAR / bottom buttons in 390x844)',
  );
});

// 3. AudioManager pause/resume async race & missing-buffer wedge
check('AudioManager resume() does not wedge isPaused=true on missing buffer and playBgm() honors isPaused after await', () => {
  const src = readText('src/audio/audioManager.ts');
  const resumeBlock = src.slice(src.indexOf('public async resume('), src.indexOf('public togglePlayPause('));
  assert(
    !/if\s*\(\s*!buf\s*\|\|\s*!this\.ctx\s*\|\|\s*this\.currentTrack\s*!==\s*trackName\s*\)\s*return;/.test(resumeBlock),
    'AudioManager.resume() returns early without clearing isPaused=false / emitChange() when buffer/ctx unavailable',
  );
  const playBgmBlock = src.slice(src.indexOf('public async playBgm('), src.indexOf('public pause('));
  assert(
    /await\s+this\.loadBuffer[\s\S]*if\s*\([^)]*this\.isPaused/.test(playBgmBlock),
    'AudioManager.playBgm() does not check this.isPaused after awaiting loadBuffer()',
  );
});

// 4. Jacob wolf consistency in zona6_pier
check('main.ts swaps jacob_pier sprite to jacob_lobo in zona6 when jacob_wolf_petted is true', () => {
  const src = readText('src/main.ts');
  const hasZona6Wolf = /zona6/.test(src.slice(src.indexOf('jacobWolfPetted'), src.indexOf('jacobWolfPetted') + 450)) &&
    /jacob_pier/.test(src.slice(src.indexOf('jacobWolfPetted'), src.indexOf('jacobWolfPetted') + 450));
  assert(
    hasZona6Wolf,
    'main.ts only swaps jacob_npc in zona3; jacob_pier in zona6 stays human despite #speaker:jacob #expr:lobo dialogue',
  );
});

// 5. Atlas, map sprites, beatmaps, Nathalia idle stability, CSS & Dex wiring
check('Every object sprite across all 7 maps resolves in characters_atlas.json', () => {
  const atlas = readJson('src/generated/characters_atlas.json').frames || {};
  const maps = [
    'zona1_praia',
    'zona2_penhasco_gahoole',
    'zona3_lapush',
    'zona4_cidade_baixa_palco',
    'zona_lotr_terra_media',
    'zona5_verona',
    'zona6_pier',
  ];
  for (const m of maps) {
    const j = readJson(`content/maps/${m}.json`);
    const objs = j.layers.find((l) => l.name === 'objects')?.objects || [];
    for (const o of objs) {
      if (o.type === 'spawn' || o.type === 'portal' || o.type === 'trigger') continue;
      const p = Object.fromEntries((o.properties || []).map((x) => [x.name, x.value]));
      const sp = o.type === 'gift' ? 'gift' : o.type === 'save_point' ? 'save_point' : p.sprite || o.name;
      assert(atlas[`${sp}_idle`] || atlas[sp], `${m}: sprite "${sp}" missing in characters_atlas.json`);
    }
  }
});

check('All 6 guitarHero beatmaps in tracks.json have valid timestamps and lanes 0..3', () => {
  const manifest = readJson('public/assets/audio/tracks.json');
  const playableIds = Object.keys(manifest.tracks).filter((id) => manifest.tracks[id].playable);
  assert(playableIds.length === 6, `Expected 6 playable tracks, got ${playableIds.length}`);
  for (const id of playableIds) {
    const tr = manifest.tracks[id];
    const gh = manifest.guitarHero[id];
    assert(gh && gh.notes.length >= 24, `${id} has too few notes (${gh?.notes?.length})`);
    for (const n of gh.notes) {
      assert(n.t >= 1.5 && n.t <= tr.durationSec - 1.5, `${id} note out of bounds: t=${n.t} / dur=${tr.durationSec}`);
      assert([0, 1, 2, 3].includes(n.lane), `${id} invalid lane: ${n.lane}`);
    }
  }
});

await checkAsync('nathalia_idle_down keeps face/mouth pixel-locked across idle cycle', async () => {
  const atlasMeta = readJson('src/generated/characters_atlas.json');
  const atlas = atlasMeta.frames;
  const scale = atlasMeta.scale || 1;
  const frames = atlas.nathalia_idle_down;
  assert(frames && frames.length === 4, 'nathalia_idle_down must have 4 frames');
  const { data, info } = await sharp('public/assets/sprites/characters_atlas.webp')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width;
  for (const fIdx of [1, 3]) {
    for (let y = 0; y < 28 * scale; y++) {
      for (let x = 0; x < frames[0].w; x++) {
        const i0 = ((frames[0].y + y) * W + (frames[0].x + x)) * 4;
        const ik = ((frames[fIdx].y + y) * W + (frames[fIdx].x + x)) * 4;
        assert(
          data[i0] === data[ik] && data[i0 + 1] === data[ik + 1] && data[i0 + 2] === data[ik + 2] && data[i0 + 3] === data[ik + 3],
          `nathalia_idle_down frame ${fIdx} differs from frame 0 in head/face at (${x},${y})`,
        );
      }
    }
  }
  // Frame 2 (blink) must not alter mouth/chin (y=20..27 * scale)
  for (let y = 20 * scale; y < 28 * scale; y++) {
    for (let x = 0; x < frames[0].w; x++) {
      const i0 = ((frames[0].y + y) * W + (frames[0].x + x)) * 4;
      const i2 = ((frames[2].y + y) * W + (frames[2].x + x)) * 4;
      assert(
        data[i0] === data[i2] && data[i0 + 1] === data[i2 + 1] && data[i0 + 2] === data[i2 + 2] && data[i0 + 3] === data[i2 + 3],
        `nathalia_idle_down blink frame alters mouth/chin at (${x},${y})`,
      );
    }
  }
});

check('CSS layout invariants (.dlg-choices scroll, cutscene z-index > dialogue z-index) and Dex speaker mapping', () => {
  const css = readText('src/styles/main.css');
  assert(
    /\.dlg-choices\s*\{[^}]*max-height:\s*45dvh;[^}]*overflow-y:\s*auto;/s.test(css),
    '.dlg-choices must cap max-height and enable overflow-y: auto for 6-song menus on 390x844',
  );
  const cutZ = Number(css.match(/\.cutscene-overlay\s*\{[^}]*z-index:\s*(\d+)/s)?.[1] || 0);
  const dlgZ = Number(css.match(/#dialogue-overlay\s*\{[^}]*z-index:\s*(\d+)/s)?.[1] || 0);
  assert(cutZ > dlgZ, `cutscene-overlay z-index (${cutZ}) must exceed #dialogue-overlay (${dlgZ})`);

  const mainTs = readText('src/main.ts');
  const bioTs = readText('src/ui/biopedex.ts');
  const dexIds = new Set([...bioTs.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]));
  const mapBlock = mainTs.slice(mainTs.indexOf('SPEAKER_TO_DEX'), mainTs.indexOf('function discoverFromSpeaker'));
  const mappedVals = [...mapBlock.matchAll(/:\s*'([^']+)'/g)].map((m) => m[1]);
  assert(mappedVals.length >= 30, 'Expected >= 30 SPEAKER_TO_DEX mappings');
  for (const dexId of mappedVals) {
    assert(dexIds.has(dexId), `SPEAKER_TO_DEX target "${dexId}" not found in DEX_ENTRIES`);
  }
});

console.log(`\nChallenger Summary: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
}
