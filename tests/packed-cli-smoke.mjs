import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { checkLibrary } from "./packed-library-smoke.mjs";

// Run after npm run build; consume the archive as a separate npm project.
const root = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'fjell-docs-packed-'));
try {
  const pack = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', dir], { cwd: root, encoding: 'utf8' }));
  const archive = resolve(dir, pack[0].filename);
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'packed-cli-consumer', private: true, type: 'module' }));
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', archive, 'typescript@5.9.3'], { cwd: dir, stdio: 'inherit' });
  const cli = join(dir, 'node_modules', '.bin', 'copy-docs');
  const missing = spawnSync(cli, [], { cwd: dir, encoding: 'utf8' });
  assert.equal(missing.status, 1, `missing config must exit 1: ${missing.error || missing.stderr}`);
  assert.match(missing.stderr, /docs\.config\.ts not found/);
  writeFileSync(join(dir, 'README.md'), 'packed CLI marker\n');
  mkdirSync(join(dir, 'docs'));
  writeFileSync(join(dir, 'docs.config.ts'), "export default { filesToCopy: [{source: 'README.md', destination: 'docs/README.md'}] };\n");
  writeFileSync(join(dir, 'docs.config.js'), 'preserve me');
  const run = spawnSync(cli, [], { cwd: dir, encoding: 'utf8' });
  assert.equal(run.status, 0, `CLI failed: ${run.error || run.stderr}`);
  assert.match(run.stdout, /Documentation files copied successfully/);
  assert.equal(readFileSync(join(dir, 'docs', 'README.md'), 'utf8'), 'packed CLI marker\n');
  console.log('Packed CLI success and missing-config negative control passed');
  checkLibrary(dir);
  assert.equal(readFileSync(join(dir, 'docs.config.js'), 'utf8'), 'preserve me');
  rmSync(join(dir, 'node_modules', 'typescript'), { recursive: true, force: true });
  const noTs = spawnSync(cli, [], { cwd: dir, encoding: 'utf8' });
  assert.equal(noTs.status, 1, `missing TypeScript must exit 1: ${noTs.stderr}`);
  assert.match(noTs.stderr, /npm install --save-dev typescript/);
  assert.equal(readFileSync(join(dir, 'docs.config.js'), 'utf8'), 'preserve me');
  console.log('Packed CLI success, preservation, missing-config and missing-TypeScript controls passed');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
