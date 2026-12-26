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

const files = walk(distDir).sort((a, b) => b.size - a.size);
const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
const totalKB = totalBytes / 1024;

console.log(`Total dist/ size: ${totalKB.toFixed(1)} KB (${(totalKB / 1024).toFixed(2)} MB)`);
console.log('Top 10 largest files:');
for (const f of files.slice(0, 10)) {
  console.log(`  ${(f.size / 1024).toFixed(1).padStart(7)} KB  ${path.relative(distDir, f.path)}`);
}

if (totalKB > 5000) {
  console.error(`ERROR: Build exceeds hard CI ceiling of 5,000 KB (${totalKB.toFixed(1)} KB)!`);
  process.exit(1);
}
if (totalKB > 3500) {
  console.warn(`WARNING: Build exceeds ideal target of 3,500 KB (${totalKB.toFixed(1)} KB).`);
} else {
  console.log('✓ Build size is well below the 3,500 KB ideal budget.');
}
