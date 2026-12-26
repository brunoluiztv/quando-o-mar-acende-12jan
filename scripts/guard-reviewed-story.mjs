import fs from 'node:fs';

function collectStrings(value, out = []) {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

const raw = fs.readFileSync(0, 'utf8').trim();
let payload = {};
if (raw) {
  try {
    payload = JSON.parse(raw);
  } catch {
    process.stdout.write(JSON.stringify({ decision: 'allow' }));
    process.exit(0);
  }
}

const toolName = payload?.toolCall?.name ?? '';
const args = payload?.toolCall?.args ?? {};
const strings = collectStrings(args).map((s) => s.replace(/\\/g, '/').toLowerCase());

const touchesReviewed = strings.some((s) => s.includes('content/story/reviewed'));

if (touchesReviewed) {
  // Allow read-only inspection via run_command only if explicitly reading, block writes/edits/commands targeting reviewed/
  if (toolName === 'write_file' || toolName === 'edit_file' || toolName === 'run_command') {
    process.stdout.write(
      JSON.stringify({
        decision: 'deny',
        reason: 'Bloqueado: content/story/reviewed/ é exclusivo para revisão humana.',
      }),
    );
    process.exit(0);
  }
}

process.stdout.write(JSON.stringify({ decision: 'allow' }));
