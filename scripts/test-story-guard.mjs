import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';

const guardPath = path.resolve('scripts/guard-reviewed-story.mjs');

function runGuard(payload) {
  const out = execFileSync('node', [guardPath], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
  });
  return JSON.parse(out);
}

const deniedWrite = runGuard({
  toolCall: {
    name: 'write_file',
    args: { Path: 'c:/proj/content/story/reviewed/main.ink', Content: 'test' },
  },
});
assert.equal(deniedWrite.decision, 'deny', 'Should deny write_file to content/story/reviewed/');

const deniedCmd = runGuard({
  toolCall: {
    name: 'run_command',
    args: { CommandLine: 'Copy-Item content\\story\\drafts\\main.ink content\\story\\reviewed\\main.ink' },
  },
});
assert.equal(deniedCmd.decision, 'deny', 'Should deny run_command targeting content/story/reviewed/');

const allowedDraft = runGuard({
  toolCall: {
    name: 'write_file',
    args: { Path: 'c:/proj/content/story/drafts/main.ink', Content: 'test' },
  },
});
assert.equal(allowedDraft.decision, 'allow', 'Should allow write_file to content/story/drafts/');

console.log('✓ guard-reviewed-story.mjs passed all 3 assertions (deny reviewed/, allow drafts/)');
