import fs from 'node:fs';
import path from 'node:path';

const draftsDir = path.resolve('content/story/drafts');
const reviewedDir = path.resolve('content/story/reviewed');
fs.mkdirSync(reviewedDir, { recursive: true });

for (const file of fs.readdirSync(draftsDir)) {
  const src = path.join(draftsDir, file);
  const dest = path.join(reviewedDir, file);
  if (fs.statSync(src).isFile()) {
    fs.copyFileSync(src, dest);
    console.log(`Promovido para revisão humana: ${path.relative(process.cwd(), dest)}`);
  }
}
