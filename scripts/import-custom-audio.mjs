import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const CUSTOM_DIR = path.resolve('assets-raw/custom-audio');
const OUT_DIR = path.resolve('public/assets/audio');
const TRACKS_JSON = path.join(OUT_DIR, 'tracks.json');

const TRACK_TRIMS = {
  astra_garrafa_klein: {
    startSec: 5,
    endSec: 95,
    title: 'Garrafa de Klein',
    artist: 'Astra Centauri',
    bpm: 78,
    ghTitle: 'Astra Centauri — Garrafa de Klein',
    ghSubtitle: '78 BPM • Garrafa de Klein (0:05–1:35)',
    playable: true,
  },
  pier_jam_pelas_maos: {
    startSec: 0,
    endSec: 90,
    title: 'Pelas Minhas Mãos',
    artist: 'Astra Centauri',
    bpm: 104,
    ghTitle: 'Astra Centauri — Pelas Minhas Mãos',
    ghSubtitle: '104 BPM • Pelas Minhas Mãos (0:00–1:30)',
    playable: true,
  },
  qeva_anjo_azul: {
    startSec: 15,
    endSec: 90,
    title: 'Anjo Azul',
    artist: 'QEVA?',
    bpm: 128,
    ghTitle: 'QEVA? — Anjo Azul',
    ghSubtitle: '128 BPM • Anjo Azul (0:15–1:30)',
    playable: true,
  },
  qeva_tempo_maos: {
    startSec: 15,
    endSec: 106,
    title: 'O Tempo nas Minhas Mãos',
    artist: 'QEVA?',
    bpm: 87,
    ghTitle: 'QEVA? — O Tempo nas Minhas Mãos',
    ghSubtitle: '87 BPM • O Tempo nas Minhas Mãos (0:15–1:46)',
    playable: true,
  },
  warpaint_undertow_blue: {
    startSec: 15,
    endSec: 105,
    title: 'Common Blue',
    artist: 'Warpaint',
    bpm: 92,
    ghTitle: 'Warpaint — Common Blue',
    ghSubtitle: '92 BPM • Common Blue (0:15–1:45)',
    playable: true,
  },
  warpaint_undertow: {
    startSec: 15,
    endSec: 105,
    title: 'Undertow',
    artist: 'Warpaint',
    bpm: 102,
    ghTitle: 'Warpaint — Undertow',
    ghSubtitle: '102 BPM • Undertow (0:15–1:45)',
    playable: true,
  },
  gahoole_ventos: {
    startSec: 25,
    endSec: 115,
    title: 'Flight Home',
    artist: 'David Hirschfelder',
    bpm: 108,
    playable: false,
  },
  la_push_lullaby_rain: {
    startSec: 0,
    endSec: 90,
    title: "Bella's Lullaby",
    artist: 'Carter Burwell',
    bpm: 76,
    playable: false,
  },
  lotr_valfenda_caminhos: {
    startSec: 0,
    endSec: 90,
    title: 'Concerning Hobbits',
    artist: 'Howard Shore',
    bpm: 78,
    playable: false,
  },
  verona_belle_epoque: {
    startSec: 0,
    endSec: 90,
    title: 'A Time for Us',
    artist: 'Nino Rota',
    bpm: 84,
    playable: false,
  },
};

const SYNTH_TRACKS = {
  praia_12jan: {
    title: 'Quando o Mar Acende',
    artist: 'Praia 12/01',
    bpm: 90,
    playable: false,
  },
  battle_quorum_groove: {
    title: 'Ritmo do Mar Acendendo',
    artist: 'Batalha 12/01',
    bpm: 124,
    playable: false,
  },
  mare_respiro: {
    title: 'Respiro do Mar',
    artist: 'Píer 12/01',
    bpm: 64,
    playable: false,
  },
};

function probeDurationSec(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8' },
    ).trim();
    const val = Number(out);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function buildOnsetBeatmap(audioPath, dur, bpm) {
  try {
    const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', audioPath, '-ac', '1', '-ar', '200', '-f', 's16le', 'pipe:1'], {
      maxBuffer: 16 * 1024 * 1024,
    });
    const hopSamples = 4; // 20 ms per frame at 200 Hz
    const sampleCount = Math.floor(pcm.length / 2);
    const frameCount = Math.floor(sampleCount / hopSamples);
    if (frameCount < 40) return null;

    const rms = new Float32Array(frameCount);
    let meanRms = 0;
    for (let f = 0; f < frameCount; f++) {
      let sumSq = 0;
      const base = f * hopSamples;
      for (let k = 0; k < hopSamples; k++) {
        const s = pcm.readInt16LE((base + k) * 2) / 32768;
        sumSq += s * s;
      }
      rms[f] = Math.sqrt(sumSq / hopSamples);
      meanRms += rms[f];
    }
    meanRms /= frameCount;

    const flux = new Float32Array(frameCount);
    let meanFlux = 0;
    for (let f = 1; f < frameCount; f++) {
      const diff = Math.max(0, rms[f] - rms[f - 1]);
      flux[f] = diff;
      meanFlux += diff;
    }
    meanFlux /= frameCount;

    const minT = 1.6;
    const maxT = Math.max(minT + 4, dur - 2.0);
    const notes = [];
    let lastT = -1;
    let lane = 0;
    let prevSign = 1;

    for (let f = 2; f < frameCount - 2; f++) {
      const t = f * 0.02;
      if (t < minT || t > maxT) continue;
      if (t - lastT < 0.36) continue;
      const isPeak = flux[f] >= flux[f - 1] && flux[f] > flux[f + 1];
      const thresh = meanFlux * 1.45 + meanRms * 0.08;
      if (isPeak && flux[f] > thresh) {
        const sustained = rms[f] > meanRms * 1.35 && rms[f + 2] > meanRms * 1.15;
        const stepDir = rms[f] > rms[f - 2] ? 1 : -1;
        lane = (lane + (stepDir === prevSign ? 1 : 2)) % 4;
        prevSign = stepDir;
        notes.push({
          t: Number(t.toFixed(3)),
          lane,
          dur: sustained ? 0.45 : 0,
        });
        lastT = t;
      }
    }

    if (notes.length >= 24) {
      return notes;
    }
  } catch {
    // Fall back to BPM phrasing below
  }

  const step = 60 / (bpm || 90);
  const notes = [];
  let lane = 0;
  for (let t = 1.6; t < dur - 2.0; t += step * 0.5) {
    if (Math.round(t / (step * 0.5)) % 3 !== 0) {
      notes.push({ t: Number(t.toFixed(3)), lane: lane % 4, dur: 0 });
      lane = (lane + 1) % 4;
    }
  }
  return notes;
}

if (!fs.existsSync(CUSTOM_DIR)) {
  fs.mkdirSync(CUSTOM_DIR, { recursive: true });
  console.log('Created assets-raw/custom-audio/. Drop .mp3/.m4a/.wav files named by track ID (e.g. astra_garrafa_klein.mp3) and re-run.');
  process.exit(0);
}

if (!fs.existsSync(TRACKS_JSON)) {
  console.error('ERROR: public/assets/audio/tracks.json not found. Run `pnpm run audio:build` first.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(TRACKS_JSON, 'utf8'));
const validExts = new Set(['.mp3', '.m4a', '.wav', '.ogg', '.flac', '.webm', '.opus', '.aac', '.mp4']);

// Deduplicate by track ID, preferring newest file if multiple extensions exist
const latestById = new Map();
for (const file of fs.readdirSync(CUSTOM_DIR)) {
  const ext = path.extname(file).toLowerCase();
  if (!validExts.has(ext)) continue;
  const id = path.basename(file, ext);
  const fullPath = path.join(CUSTOM_DIR, file);
  const mtimeMs = fs.statSync(fullPath).mtimeMs;
  const prev = latestById.get(id);
  if (!prev || mtimeMs > prev.mtimeMs) {
    latestById.set(id, { file, fullPath, mtimeMs });
  }
}

manifest.tracks ??= {};
manifest.guitarHero ??= {};

if (latestById.size === 0) {
  console.log('No custom audio files found in assets-raw/custom-audio/. Syncing track metadata only.');
}

for (const [id, entry] of latestById.entries()) {
  const trim = TRACK_TRIMS[id];
  if (!manifest.tracks[id] && !trim) {
    console.warn(`Skipping unknown track ID "${id}" (expected one of: ${Object.keys(TRACK_TRIMS).join(', ')})`);
    continue;
  }

  manifest.tracks[id] ??= {
    bpm: trim?.bpm ?? 90,
    durationSec: 0,
    custom: true,
  };

  const srcDur = probeDurationSec(entry.fullPath);
  const rawStart = trim ? trim.startSec : 0;
  const startSec = srcDur > 15 ? Math.max(0, Math.min(rawStart, Math.max(0, srcDur - 12))) : rawStart;
  const targetLen = trim ? Math.max(10, trim.endSec - startSec) : 90;
  const clipDur = srcDur > 0 ? Math.max(10, Math.min(targetLen, srcDur - startSec)) : targetLen;
  const fadeOutStart = Math.max(0, clipDur - 1.5);
  const outPath = path.join(OUT_DIR, `${id}.m4a`);

  console.log(`Importing ${entry.file} (${startSec}s -> ${(startSec + clipDur).toFixed(1)}s) -> public/assets/audio/${id}.m4a ...`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      entry.fullPath,
      '-ss',
      String(startSec),
      '-t',
      String(clipDur),
      '-vn',
      '-af',
      `asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.6,afade=t=out:st=${fadeOutStart.toFixed(2)}:d=1.5`,
      '-c:a',
      'aac',
      '-ac',
      '2',
      '-ar',
      '44100',
      '-b:a',
      '112k',
      '-movflags',
      '+faststart',
      outPath,
    ],
    { stdio: 'inherit' },
  );

  const dur = Math.max(10, probeDurationSec(outPath) || clipDur);
  if (trim?.bpm) manifest.tracks[id].bpm = trim.bpm;
  manifest.tracks[id].durationSec = Number(dur.toFixed(3));
  manifest.tracks[id].custom = true;
  manifest.tracks[id].trimStartSec = startSec;
  manifest.tracks[id].trimEndSec = Number((startSec + dur).toFixed(3));
  if (trim?.title) manifest.tracks[id].title = trim.title;
  if (trim?.artist) manifest.tracks[id].artist = trim.artist;
  manifest.tracks[id].playable = Boolean(trim?.playable);

  if (trim?.playable || manifest.guitarHero[id]) {
    const bpm = trim?.bpm || manifest.tracks[id].bpm || 90;
    const chartTitle = trim?.ghTitle || (trim?.artist && trim?.title ? `${trim.artist} — ${trim.title}` : manifest.guitarHero[id]?.title || id);
    const chartSubtitle = trim?.ghSubtitle || manifest.guitarHero[id]?.subtitle || `${bpm} BPM • ${trim?.title || id}`;
    manifest.guitarHero[id] = {
      id,
      title: chartTitle,
      subtitle: chartSubtitle,
      bpm,
      durationSec: Number(dur.toFixed(3)),
      notes: buildOnsetBeatmap(outPath, dur, bpm),
    };
  }
}

// Backfill separate title, artist, bpm, and playable flags across all 13 tracks (including synthesized tracks)
for (const [id, meta] of [...Object.entries(TRACK_TRIMS), ...Object.entries(SYNTH_TRACKS)]) {
  if (!manifest.tracks[id]) continue;
  if (!manifest.tracks[id].bpm && meta.bpm) manifest.tracks[id].bpm = meta.bpm;
  manifest.tracks[id].title = meta.title;
  manifest.tracks[id].artist = meta.artist;
  manifest.tracks[id].playable = Boolean(meta.playable);
  if (meta.playable && manifest.guitarHero[id]) {
    manifest.guitarHero[id].title = meta.ghTitle || `${meta.artist} — ${meta.title}`;
    if (meta.ghSubtitle) manifest.guitarHero[id].subtitle = meta.ghSubtitle;
  }
}

fs.writeFileSync(TRACKS_JSON, JSON.stringify(manifest, null, 2));
console.log('✓ Custom audio import & Guitar Hero beatmap sync complete.');
