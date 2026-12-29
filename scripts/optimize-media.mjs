import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith('.webp')) out.push(p);
  }
  return out;
}

const dirs = [
  'public/assets/cutscenes',
  'public/assets/keepsakes',
  'public/assets/portraits',
  'public/assets/sprites',
];

const files = dirs.flatMap((d) => walk(d));
if (files.length === 0) {
  console.error('ERROR: No .webp pixel-art assets found!');
  process.exit(1);
}

let errors = 0;
for (const file of files) {
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const isSprite = rel.startsWith('public/assets/sprites/');
  const isPortrait = rel.startsWith('public/assets/portraits/');
  const isCutscene = rel.startsWith('public/assets/cutscenes/');
  const isKeepsake = rel.startsWith('public/assets/keepsakes/');
  const isGiftOrPhoto = isKeepsake && /^(?:gift|photo)_\d+\.webp$/.test(path.basename(rel));
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  if (info.width <= 0 || info.height <= 0) {
    console.error(`ERROR: Invalid dimensions in ${rel}`);
    errors++;
    continue;
  }

  if (isPortrait && (info.width !== 256 || info.height !== 256)) {
    console.error(`ERROR: Portrait ${rel} is ${info.width}x${info.height} (expected strictly 256x256)`);
    errors++;
  }
  if (isCutscene && (info.width !== 540 || info.height !== 960)) {
    console.error(`ERROR: Cutscene ${rel} is ${info.width}x${info.height} (expected 540x960)`);
    errors++;
  }
  if (isGiftOrPhoto && (info.width !== 600 || info.height !== 400)) {
    console.error(`ERROR: Keepsake ${rel} is ${info.width}x${info.height} (expected 600x400)`);
    errors++;
  }

  const isIndexedTileset = isSprite && rel.includes('tileset');
  const colors = new Set();
  let dirtyAlpha = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) continue;
    if (isSprite && a !== 255) {
      dirtyAlpha++;
    }
    if (isIndexedTileset) {
      colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
    }
  }

  if (dirtyAlpha > 0) {
    console.error(`ERROR: ${rel} has ${dirtyAlpha} semi-transparent sprite pixels (expected binary alpha 0/255)`);
    errors++;
  }
  if (isIndexedTileset && colors.size > 256) {
    console.error(`ERROR: ${rel} has ${colors.size} unique colors (max 256 indexed pixel art)`);
    errors++;
  }

  console.log(`✓ ${rel} (${info.width}x${info.height}${isIndexedTileset ? `, ${colors.size} colors` : ', full-color lossless'})`);
}

if (errors > 0) {
  console.error(`ERROR: Media check failed with ${errors} error(s)!`);
  process.exit(1);
}

console.log(`✓ All ${files.length} WebP assets verified (HD 540x960 cutscenes, 256x256 portraits, 600x400 keepsakes, binary-alpha HD sprites)`);
