import fs from 'node:fs';
import path from 'node:path';
import { Compiler } from 'inkjs/compiler/Compiler';

function resolveStoryFile(filename) {
  const reviewed = path.resolve('content/story/reviewed', filename);
  if (fs.existsSync(reviewed)) return reviewed;
  return path.resolve('content/story/drafts', filename);
}

const inkPath = resolveStoryFile('main.ink');
const cartaPath = resolveStoryFile('carta-12-jan.json');

const inkSource = fs.readFileSync(inkPath, 'utf8');
const errors = [];
const warnings = [];
const compiler = new Compiler(inkSource, {
  errorHandler: (msg, type) => {
    if (type === 2) errors.push(msg);
    else warnings.push(msg);
  },
});

let compiled;
try {
  compiled = compiler.Compile();
} catch (err) {
  for (const e of errors) console.error('INK ERROR:', e);
  for (const e of compiler.errors || []) console.error('INK ERR:', e);
  throw err;
}

if (errors.length > 0 || (compiler.errors && compiler.errors.length > 0)) {
  for (const e of [...errors, ...(compiler.errors || [])]) console.error('INK ERROR:', e);
  process.exit(1);
}

const jsonStr = compiled.ToJson();
fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/story.ink.json', jsonStr, 'utf8');
fs.copyFileSync(cartaPath, 'src/generated/carta.json');

console.log(`✓ Compiled ${path.relative(process.cwd(), inkPath)} -> src/generated/story.ink.json (${(Buffer.byteLength(jsonStr) / 1024).toFixed(1)} KB)`);
console.log(`✓ Copied ${path.relative(process.cwd(), cartaPath)} -> src/generated/carta.json`);
