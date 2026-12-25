import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { copyDocs } from '../../src/scripts/copy-docs-core';

const TEST_DIR = path.join(__dirname, 'test project dir for copy docs');

describe('copy-docs script', () => {
  const originalProcessExit = process.exit;
  const originalConsoleLog = console.log;
  const originalConsoleError = console.error;

  beforeEach(() => {
    process.exit = vi.fn() as any;
    console.log = vi.fn();
    console.error = vi.fn();

    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true, force: true });
    }
    fs.mkdirSync(TEST_DIR, { recursive: true });
    fs.mkdirSync(path.join(TEST_DIR, 'docs'));
  });

  afterEach(() => {
    process.exit = originalProcessExit;
    console.log = originalConsoleLog;
    console.error = originalConsoleError;

    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true, force: true });
    }
    vi.clearAllMocks();
  });

  const createTestFile = (name: string, content: string) => {
    fs.writeFileSync(path.join(TEST_DIR, name), content);
  };

  const createDocsConfig = (filesToCopy: any) => {
    const configContent = `export default ${JSON.stringify({ filesToCopy }, null, 2)};`;
    createTestFile('docs.config.ts', configContent);
  };

  test('successfully copies documentation files', async () => {
    createTestFile('README.md', 'Test README content');
    createTestFile('API.md', 'Test API content');
    createDocsConfig([
      { source: 'README.md', destination: 'docs/README.md' },
      { source: 'API.md', destination: 'docs/API.md' },
    ]);

    await copyDocs(TEST_DIR);

    const readmeContent = fs.readFileSync(path.join(TEST_DIR, 'docs/README.md'), 'utf-8');
    expect(readmeContent).toBe('Test README content');

    const apiContent = fs.readFileSync(path.join(TEST_DIR, 'docs/API.md'), 'utf-8');
    expect(apiContent).toBe('Test API content');

    expect(fs.existsSync(path.join(TEST_DIR, 'docs.config.js'))).toBe(false);
    expect(console.log).toHaveBeenCalledWith('Documentation files copied successfully!');
    expect(process.exit).not.toHaveBeenCalled();
  });

  test('preserves an existing JavaScript config and copies filenames with spaces', async () => {
    createTestFile('docs.config.js', 'original content');
    createTestFile('source file.md', 'safe copy');
    createDocsConfig([{ source: 'source file.md', destination: 'docs/destination file.md' }]);
    await copyDocs(TEST_DIR);
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs.config.js'), 'utf8')).toBe('original content');
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs/destination file.md'), 'utf8')).toBe('safe copy');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
    expect(process.exit).not.toHaveBeenCalled();
  });

  test('loads parent and sibling TypeScript helpers together from a relative cwd', async () => {
    fs.mkdirSync(path.join(TEST_DIR, 'project with spaces', 'docs'), { recursive: true });
    createTestFile('package.json', '{"type":"module"}');
    createTestFile('shared.ts', "export const source = 'source file.md';");
    createTestFile('project with spaces/helper.ts', "export const destination = 'docs/result.md';");
    createTestFile('project with spaces/source file.md', 'helper data');
    createTestFile('project with spaces/docs.config.js', 'original');
    createTestFile('project with spaces/docs.config.ts', "import {source} from '../shared.js'; import {destination} from './helper.js'; export default {filesToCopy:[{source,destination}]};");
    const project = path.join(TEST_DIR, 'project with spaces');
    await copyDocs(path.relative(process.cwd(), project));
    expect(process.exit).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(project, 'docs/result.md'), 'utf8')).toBe('helper data');
    expect(fs.readFileSync(path.join(project, 'docs.config.js'), 'utf8')).toBe('original');
    expect(fs.readdirSync(project).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('loads an existing relative JavaScript helper', async () => {
    createTestFile('package.json', '{"type":"module"}');
    createTestFile('helper.js', "export const source = 'README.md';");
    createTestFile('README.md', 'javascript helper');
    createTestFile('docs.config.ts', "import {source} from './helper.js'; export default {filesToCopy:[{source,destination:'docs/result.md'}]};");
    await copyDocs(TEST_DIR);
    expect(process.exit).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs/result.md'), 'utf8')).toBe('javascript helper');
  });

  test('resolves import.meta.url relative to the original config', async () => {
    createTestFile('package.json', '{"type":"module"}');
    createTestFile('source file.md', 'original location');
    createTestFile('docs.config.ts', "import {fileURLToPath} from 'node:url'; export default {filesToCopy:[{source:fileURLToPath(new URL('./source file.md',import.meta.url)),destination:'docs/result.md'}]};");
    await copyDocs(TEST_DIR);
    expect(process.exit).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs/result.md'), 'utf8')).toBe('original location');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('preserves helper module metadata for TypeScript and JavaScript', async () => {
    createTestFile('package.json', '{"type":"module"}');
    fs.mkdirSync(path.join(TEST_DIR, 'helpers'));
    createTestFile('helpers/source.md', 'adjacent helper asset');
    createTestFile('helpers/helper.ts', `import {fileURLToPath} from 'node:url';
      export const source = fileURLToPath(new URL('./source.md', import.meta.url));
      export const filename = import.meta.filename; export const dirname = import.meta.dirname;`);
    createTestFile('helpers/check.js', `export const filename = import.meta.filename;
      export const dirname = import.meta.dirname;`);
    createTestFile('docs.config.ts', `import {source,filename,dirname} from './helpers/helper.js';
      import * as js from './helpers/check.js';
      import {join} from 'node:path';
      if (filename !== join(dirname, 'helper.js') || js.filename !== join(js.dirname, 'check.js') ||
          dirname !== js.dirname) throw new Error('incorrect module metadata');
      export default {filesToCopy:[{source,destination:'docs/result.md'}]};`);
    await copyDocs(TEST_DIR);
    expect(process.exit).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs/result.md'), 'utf8')).toBe('adjacent helper asset');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('cleans owned temporary output after a TypeScript error', async () => {
    createTestFile('docs.config.js', 'original');
    createTestFile('docs.config.ts', 'export default { broken: ; };');
    await copyDocs(TEST_DIR);
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs.config.js'), 'utf8')).toBe('original');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('exits with error if docs.config.ts is not found', async () => {
    await copyDocs(TEST_DIR);
    expect(console.error).toHaveBeenCalledWith('Error: docs.config.ts not found in current directory');
    expect(process.exit).toHaveBeenCalledWith(1);
  });
});
