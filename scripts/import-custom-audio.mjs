import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const CUSTOM_DIR = path.resolve('assets-raw/custom-audio');
const OUT_DIR = path.resolve('public/assets/audio');
const TRACKS_JSON = path.join(OUT_DIR, 'tracks.json');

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
const validExts = new Set(['.mp3', '.m4a', '.wav', '.ogg', '.flac']);
const files = fs.readdirSync(CUSTOM_DIR).filter((f) => validExts.has(path.extname(f).toLowerCase()));

if (files.length === 0) {
  console.log('No custom audio files found in assets-raw/custom-audio/. Keeping synthesized studio tracks.');
  process.exit(0);
}

for (const file of files) {
  const id = path.basename(file, path.extname(file));
  if (!manifest.tracks[id]) {
    console.warn(`Skipping unknown track ID "${id}" (expected one of: ${Object.keys(manifest.tracks).join(', ')})`);
    continue;
  }
  const srcPath = path.join(CUSTOM_DIR, file);
  const outPath = path.join(OUT_DIR, `${id}.m4a`);
  console.log(`Importing ${file} -> public/assets/audio/${id}.m4a ...`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      srcPath,
      '-t',
      '90',
      '-af',
      'loudnorm=I=-16:TP=-1.5:LRA=11',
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

  const probe = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', outPath],
    { encoding: 'utf8' },
  ).trim();
  const dur = Math.max(10, Number(probe) || manifest.tracks[id].durationSec);
  manifest.tracks[id].durationSec = Number(dur.toFixed(3));
  manifest.tracks[id].custom = true;

  if (manifest.guitarHero[id]) {
    const chart = manifest.guitarHero[id];
    const step = 60 / (chart.bpm || 90);
    const notes = [];
    let lane = 0;
    for (let t = 1.6; t < dur - 2.0; t += step * 0.5) {
      if (Math.round(t / (step * 0.5)) % 3 !== 0) {
        notes.push({ t: Number(t.toFixed(3)), lane: lane % 4, dur: 0 });
        lane = (lane + 1) % 4;
      }
    }
    chart.durationSec = Number(dur.toFixed(3));
    chart.notes = notes;
  }
}

fs.writeFileSync(TRACKS_JSON, JSON.stringify(manifest, null, 2));
console.log('✓ Custom audio import & Guitar Hero beatmap sync complete.');
