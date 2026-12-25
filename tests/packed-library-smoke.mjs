// Called by the packed CLI test after it has installed the tarball outside the repository.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function checkLibrary(dir) {
  const run = (program, args) => execFileSync(program, args, { cwd: dir, stdio: 'inherit' });
  const root = join(dir, 'node_modules', '@fjell', 'docs-template');
  const json = file => JSON.parse(readFileSync(join(root, file), 'utf8'));
  const manifest = json('package.json');
  for (const value of Object.values(manifest.exports)) {
    for (const file of typeof value === 'string' ? [value] : Object.values(value)) {
      assert.ok(existsSync(join(root, file)), `Missing packed export ${file}`);
    }
  }
  const guide = json('FJELL_AGENT.json');
  assert.equal(guide.distribution.name, manifest.name);
  assert.equal(guide.distribution.version, manifest.version);
  for (const file of ['AGENTS.md', ...Object.values(guide.reading)]) {
    assert.ok(readFileSync(join(root, file), 'utf8').trim());
  }
  // Import the app before adding the optional build peers.
  writeFileSync(join(dir, 'render.mjs'), `
    import assert from 'node:assert/strict';
    import { isValidElement } from 'react';
    import { renderToStaticMarkup } from 'react-dom/server';
    import { DocsApp, renderDocsApp } from '@fjell/docs-template';
    const tree = renderDocsApp({
      projectName: 'Packed Fjell', sections: [], filesToCopy: [],
      branding: {theme: 'light'}, basePath: '/', port: 3000, version: {source: 'manual'}
    });
    assert.ok(isValidElement(tree));
    assert.equal(tree.type, DocsApp);
    assert.match(renderToStaticMarkup(tree), /Packed/);
  `);
  run(process.execPath, ['render.mjs']);
  run('npm', [
    'install', '--ignore-scripts', '--no-audit', '--no-fund',
    '@types/node@24', '@types/react@19', '@types/react-dom@19',
    'vite@8.4.5', '@vitejs/plugin-react@5.2.0'
  ]);
  writeFileSync(join(dir, 'sample.mts'), `
    import { type DocsConfig, renderDocsApp } from '@fjell/docs-template';
    import { createDocsViteConfig } from '@fjell/docs-template/config';
    import '@fjell/docs-template/styles';
    import '@fjell/docs-template/dist/index.css';
    declare const settings: DocsConfig;
    renderDocsApp(settings);
    createDocsViteConfig({basePath: '/guides/'});
    // @ts-expect-error A complete DocsConfig is required.
    renderDocsApp({ projectName: 'No other fields' });
  `);
  for (const [resolution, module] of [['NodeNext', 'NodeNext'], ['Bundler', 'ESNext']]) {
    run(process.execPath, [
      'node_modules/typescript/bin/tsc', '--strict', '--noEmit', '--target', 'ES2022',
      '--noUncheckedSideEffectImports', '--module', module, '--moduleResolution', resolution, 'sample.mts'
    ]);
  }
  writeFileSync(join(dir, 'style.mjs'), `
    import assert from 'node:assert/strict';
    import { build } from 'vite';
    import { createDocsViteConfig } from '@fjell/docs-template/config';
    const config = createDocsViteConfig({basePath: '/guides/', packageJsonPath: 'package.json'});
    assert.equal(config.base, '/guides/');
    const result = await build({
      configFile: false, logLevel: 'error',
      build: { write: false, assetsInlineLimit: 0, rollupOptions: { input: 'skin.js' } }
    });
    const files = result.output.filter(x => x.type === 'asset');
    const style = files.find(f => f.fileName.endsWith('.css'));
    const image = files.find(f => f.fileName.endsWith('.png'));
    assert.ok(style && image, 'Expected the bundled CSS and its local background image');
    assert.ok(String(style.source).includes(image.fileName));
  `);
  writeFileSync(join(dir, 'skin.js'), "import '@fjell/docs-template/styles';\n");
  run(process.execPath, ['style.mjs']);
  console.log('Packed ESM, React, strict types, Vite, CSS assets and agent guides passed');
}
