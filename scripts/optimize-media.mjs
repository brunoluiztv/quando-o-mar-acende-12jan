import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PALETTE = JSON.parse(fs.readFileSync('assets-raw/palettes/endesga-32.json', 'utf8')).colors;
const PALETTE_SET = new Set(
  PALETTE.map((hex) => {
    const n = parseInt(hex.slice(1), 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  }),
);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith('.webp')) out.push(p);
  }
  return out;
}

const files = [
  ...walk('public/assets/cutscenes'),
  ...walk('public/assets/portraits'),
  ...walk('public/assets/sprites'),
];

let offPalettePixels = 0;
for (const file of files) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const key = `${data[i]},${data[i + 1]},${data[i + 2]}`;
    if (!PALETTE_SET.has(key)) {
      offPalettePixels++;
    }
  }
  console.log(`✓ ${path.relative(process.cwd(), file)} (${info.width}x${info.height})`);
}

if (offPalettePixels > 0) {
  console.error(`ERROR: Found ${offPalettePixels} pixels outside Endesga 32 palette!`);
  process.exit(1);
}
console.log(`✓ All ${files.length} WebP pixel-art assets strictly match Endesga 32 (0 off-palette pixels)`);
