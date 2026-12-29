import fs from 'node:fs';
import path from 'node:path';

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push({ path: p, size: fs.statSync(p).size });
  }
  return out;
}

const distDir = path.resolve('dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run build first.');
  process.exit(1);
}

const IDEAL_BUDGET_KB = 122880;
const HARD_CEILING_KB = 204800;

const files = walk(distDir).sort((a, b) => b.size - a.size);
const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
const totalKB = totalBytes / 1024;

const categories = {
  audio: 0,
  sprites: 0,
  portraits: 0,
  cutscenes: 0,
  keepsakes: 0,
  other: 0,
};

for (const f of files) {
  const rel = path.relative(distDir, f.path).replace(/\\/g, '/');
  if (rel.startsWith('assets/audio/')) categories.audio += f.size;
  else if (rel.startsWith('assets/sprites/')) categories.sprites += f.size;
  else if (rel.startsWith('assets/portraits/')) categories.portraits += f.size;
  else if (rel.startsWith('assets/cutscenes/')) categories.cutscenes += f.size;
  else if (rel.startsWith('assets/keepsakes/')) categories.keepsakes += f.size;
  else categories.other += f.size;
}

console.log(`Total dist/ size: ${totalKB.toFixed(1)} KB (${(totalKB / 1024).toFixed(2)} MB)`);
console.log('Breakdown by category:');
for (const [cat, bytes] of Object.entries(categories)) {
  console.log(`  ${cat.padEnd(10)} ${(bytes / 1024).toFixed(1).padStart(8)} KB`);
}
console.log('Top 10 largest files:');
for (const f of files.slice(0, 10)) {
  console.log(`  ${(f.size / 1024).toFixed(1).padStart(7)} KB  ${path.relative(distDir, f.path)}`);
}

if (totalKB > HARD_CEILING_KB) {
  console.error(`ERROR: Build exceeds hard CI ceiling of ${HARD_CEILING_KB} KB (200 MB) — got ${totalKB.toFixed(1)} KB!`);
  process.exit(1);
}
if (totalKB > IDEAL_BUDGET_KB) {
  console.warn(`WARNING: Build exceeds ideal target of ${IDEAL_BUDGET_KB} KB (120 MB) — got ${totalKB.toFixed(1)} KB.`);
} else {
  console.log(`✓ Build size is within the ${IDEAL_BUDGET_KB} KB (120 MB) ideal offline budget (ceiling: 200 MB).`);
}
