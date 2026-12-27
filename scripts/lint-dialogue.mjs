import fs from 'node:fs';
import path from 'node:path';

function resolveStoryFile(filename) {
  const reviewed = path.resolve('content/story/reviewed', filename);
  if (fs.existsSync(reviewed)) return reviewed;
  return path.resolve('content/story/drafts', filename);
}

function walkTs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTs(p, out);
    else if (entry.name.endsWith('.ts') && !p.includes('generated')) out.push(p);
  }
  return out;
}

const inkText = fs.readFileSync(resolveStoryFile('main.ink'), 'utf8');
const cartaText = fs.readFileSync(resolveStoryFile('carta-12-jan.json'), 'utf8');
const srcTexts = walkTs(path.resolve('src')).map((p) => fs.readFileSync(p, 'utf8')).join('\n');

const combined = inkText + '\n' + cartaText + '\n' + fs.readFileSync('index.html', 'utf8') + '\n' + srcTexts;
if (/veteran[ao]s?/i.test(combined)) {
  console.error('ERROR: Prohibited term "veterana/veterano" found!');
  process.exit(1);
}
if (/mar[eé][_\s]+de[_\s]+qu[oó]rum/i.test(combined)) {
  console.error('ERROR: Prohibited artificial term "maré de quórum" found!');
  process.exit(1);
}
if (/destinazione\s+proxima/i.test(combined)) {
  console.error('ERROR: Prohibited reference "Destinazione Proxima" found!');
  process.exit(1);
}

let errors = 0;
const lines = inkText.split(/\r?\n/);
lines.forEach((line, idx) => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('===') || trimmed.startsWith('VAR ') || trimmed.startsWith('~') || trimmed.startsWith('->') || trimmed.startsWith('//') || trimmed.startsWith('{') || trimmed.startsWith('}') || trimmed.startsWith('- else')) {
    return;
  }
  if (trimmed.startsWith('+') || trimmed.startsWith('#')) return;

  // Strip inline formatting tags <shake>, </shake>, <wave>, <calm>, <gold>, <cyan> and #tags
  const clean = trimmed
    .replace(/^\*\s*/, '')
    .replace(/#[^\s]+/g, '')
    .replace(/<\/?(shake|wave|calm|gold|cyan)>/g, '')
    .trim();

  if (clean.length > 135) {
    console.error(`Line ${idx + 1} exceeds 135 visible chars (${clean.length}): ${clean}`);
    errors++;
  }
});

if (errors > 0) {
  console.error(`Linter failed with ${errors} error(s).`);
  process.exit(1);
}

console.log('✓ Editorial & mobile dialogue linter passed (0 "veterana", 0 "Destinazione Proxima", all lines <= 135 visible chars)');
