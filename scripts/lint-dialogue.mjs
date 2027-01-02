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

const storyCombined = inkText + '\n' + cartaText;
if (/feliz\s+(dia\s+)?12\s+de\s+janeiro/i.test(storyCombined)) {
  console.error('ERROR: Prohibited greeting "Feliz [dia] 12 de janeiro" found in story/carta! Use "Feliz aniversário".');
  process.exit(1);
}
if (
  /quase\s+nunca\s+faz\s+festa/i.test(storyCombined) ||
  /n[aã]o\s+fazia\s+festa\s+desde\s+crian[cç]a/i.test(storyCombined) ||
  /nunca\s+esteve\s+sozinha/i.test(storyCombined) ||
  /anivers[aá]rio\s+sozinha/i.test(storyCombined) ||
  /passa(r|ndo)?\s+anivers[aá]rios?\s+sozinha/i.test(storyCombined)
) {
  console.error('ERROR: Prohibited loneliness / no-birthday-party-since-childhood phrase found in story/carta!');
  process.exit(1);
}
if (/\bSAVE\s+POINT\b/i.test(storyCombined)) {
  console.error('ERROR: Untranslated "SAVE POINT" found in story/carta! Use "Ponto de Memória".');
  process.exit(1);
}
if (/\bTREATY\s+LINE\b/i.test(storyCombined)) {
  console.error('ERROR: Untranslated "Treaty Line" found in story/carta! Use "Linha do Tratado".');
  process.exit(1);
}
if (/\b(FIGHT|ACT|ITEM|MERCY)\b/.test(storyCombined)) {
  console.error('ERROR: Untranslated English battle menu word (FIGHT/ACT/ITEM/MERCY) found in story/carta!');
  process.exit(1);
}
if (/\bReset\s+Zoom\b/i.test(storyCombined)) {
  console.error('ERROR: Untranslated "Reset Zoom" found in story/carta!');
  process.exit(1);
}
if (/quorum\s+sensing/i.test(combined)) {
  console.error('ERROR: Untranslated "quorum sensing" found! Use "detecção de quórum".');
  process.exit(1);
}
if (/filtro\s+azul/i.test(combined)) {
  console.error('ERROR: Prohibited photo-filter phrase "filtro azul..." found!');
  process.exit(1);
}
if (/\bloca\b/i.test(inkText)) {
  console.error('ERROR: Unfriendly slang "loca" found in main.ink!');
  process.exit(1);
}

let errors = 0;
let pendingSpeaker = null;
let lastDialogueSpeaker = null;
const lines = inkText.split(/\r?\n/);
lines.forEach((line, idx) => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('===') || trimmed.startsWith('VAR ') || trimmed.startsWith('~') || trimmed.startsWith('->') || trimmed.startsWith('//') || trimmed.startsWith('{') || trimmed.startsWith('}') || trimmed.startsWith('- else')) {
    if (trimmed.startsWith('===') || trimmed.startsWith('{') || trimmed.startsWith('}') || trimmed.startsWith('- else') || trimmed.startsWith('->')) {
      pendingSpeaker = null;
      lastDialogueSpeaker = null;
    }
    return;
  }
  if (trimmed.startsWith('+') || trimmed.startsWith('*') || trimmed === '-') {
    pendingSpeaker = null;
    lastDialogueSpeaker = null;
    return;
  }
  const spMatch = trimmed.match(/#speaker:([a-z0-9_]+)/);
  if (trimmed.startsWith('#')) {
    if (spMatch) pendingSpeaker = spMatch[1];
    return;
  }

  // Dialogue text line: check if it inherits from a non-narrador previous line without an explicit #speaker tag
  const explicitSpeaker = spMatch ? spMatch[1] : pendingSpeaker;
  if (!explicitSpeaker && lastDialogueSpeaker && lastDialogueSpeaker !== 'narrador') {
    console.error(`Line ${idx + 1} continues ${lastDialogueSpeaker}'s speech without #speaker:... tag (would fall back to Narrador!): ${trimmed}`);
    errors++;
  }
  lastDialogueSpeaker = explicitSpeaker || 'narrador';
  pendingSpeaker = null;

  // Strip inline formatting tags <shake>, </shake>, <wave>, <calm>, <gold>, <cyan>, <aside> and #tags
  const clean = trimmed
    .replace(/^\*\s*/, '')
    .replace(/#[^\s]+/g, '')
    .replace(/<\/?(shake|wave|calm|gold|cyan|aside)>/g, '')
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

console.log('✓ Editorial & mobile dialogue linter passed (0 prohibited terms/phrases, 0 untranslated leftovers, all lines <= 135 visible chars)');
