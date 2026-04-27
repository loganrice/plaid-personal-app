import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { extractDocsFromTestSource, renderDocsMarkdown } from '../src/docs/extract-test-docs.js';

async function main() {
  const projectRoot = process.cwd();
  const testsDir = path.join(projectRoot, 'tests');
  const docsDir = path.join(projectRoot, 'docs');
  const entries = await readdir(testsDir);
  const docs = [];

  for (const entry of entries) {
    if (!entry.endsWith('.test.ts')) continue;
    const fullPath = path.join(testsDir, entry);
    const source = await readFile(fullPath, 'utf8');
    docs.push(...extractDocsFromTestSource(source, path.relative(projectRoot, fullPath)));
  }

  await mkdir(docsDir, { recursive: true });
  const output = ['# Test-Driven Notes', '', renderDocsMarkdown(docs)].join('\n');
  await writeFile(path.join(docsDir, 'test-notes.md'), output, 'utf8');

  console.log(`Generated docs/test-notes.md from ${docs.length} documented test block(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
