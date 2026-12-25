import { build } from 'esbuild';
import { createReactConfig } from '@fjell/common-config/esbuild/react';
import { createCliConfig } from '@fjell/common-config/esbuild/cli';
import { createLibraryConfig } from '@fjell/common-config/esbuild/library';
import { copyFileSync, readFileSync, writeFileSync } from 'fs';

// Copy CSS files to dist (custom logic preserved)
const copyCSS = () => {
  const cssFiles = ['src/styles/base.css', 'src/styles/themes.css'];
  const allCSS = cssFiles.map(file => readFileSync(file, 'utf8')).join('\n');

  writeFileSync('dist/index.css', allCSS + '\n');
  copyFileSync('src/styles/pano.png', 'dist/pano.png');
  // The stylesheet is a side-effect-only export for CSS-aware bundlers.
  writeFileSync('dist/index.css.d.ts', 'export {};\n');
  console.log('CSS files bundled to dist/index.css');
};

async function buildLib() {
  try {
    console.log('Building library...');

    // Use shared React config with custom overrides for docs template
    const config = createReactConfig({
      entryPoints: ['src/index.ts'],
      outdir: 'dist',
      loader: {
        '.png': 'file',
        '.jpg': 'file',
        '.jpeg': 'file',
        '.gif': 'file',
        '.svg': 'file'
      },
      // Native ESM requires a concrete filename for the external theme export.
      alias: {
        'react-syntax-highlighter/dist/esm/styles/prism':
          'react-syntax-highlighter/dist/esm/styles/prism/index.js'
      },
      splitting: false,
      tsconfig: './tsconfig.json',
      logLevel: 'info',
      metafile: true
    });

    // Build JavaScript
    const result = await build(config);

    // Copy and bundle CSS
    copyCSS();

    // Write metafile for analysis
    writeFileSync('dist/meta.json', JSON.stringify(result.metafile, null, 2));

    console.log('Library build completed successfully');
  } catch (error) {
    console.error('Library build failed:', error);
    process.exit(1);
  }
}

async function buildScripts() {
  try {
    console.log('Building scripts...');

    // Use shared CLI config for the scripts
    const config = createCliConfig({
      entryPoints: ['src/scripts/copy-docs.ts', 'src/scripts/copy-docs-core.ts'],
      outdir: 'dist/scripts',
      additionalExternals: ['@fjell/docs-template'],
      tsconfig: './tsconfig.json',
      logLevel: 'info'
    });

    await build(config);

    console.log('Scripts build completed successfully');
  } catch (error) {
    console.error('Scripts build failed:', error);
    process.exit(1);
  }
}

async function buildConfig() {
  try {
    console.log('Building config...');

    // Use shared library config for the config files
    const config = createLibraryConfig({
      entryPoints: ['src/config/index.ts'],
      outdir: 'dist/config',
      additionalExternals: ['vite', '@vitejs/plugin-react'],
      tsconfig: './tsconfig.json',
      logLevel: 'info'
    });

    await build(config);

    console.log('Config build completed successfully');
  } catch (error) {
    console.error('Config build failed:', error);
    process.exit(1);
  }
}

async function buildAll() {
  await buildLib();
  await buildScripts();
  await buildConfig();
}

buildAll();
