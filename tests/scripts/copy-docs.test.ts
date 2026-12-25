import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'node:module';
import { copyDocs } from '../../src/scripts/copy-docs-core';

const resolvePackage = createRequire(import.meta.url).resolve;
let TEST_DIR: string;

describe('copy-docs script', () => {
  const originalProcessExit = process.exit;
  const originalConsoleLog = console.log;
  const originalConsoleError = console.error;

  const projectRoot = process.env.FJELL_TEST_PROJECT;
  if (!projectRoot) throw new Error('Missing test project directory');
  beforeAll(() => { fs.mkdirSync(projectRoot); });
  afterAll(() => { fs.rmdirSync(projectRoot); });

  beforeEach(() => {
    process.exit = vi.fn() as any;
    console.log = vi.fn();
    console.error = vi.fn();

    // Reproduce a standalone CLI project with only its own compiler and typings.
    TEST_DIR = fs.mkdtempSync(path.join(projectRoot, 'consumer '));
    fs.mkdirSync(path.join(TEST_DIR, 'node_modules'));
    fs.symlinkSync(path.dirname(resolvePackage('typescript/package.json')), path.join(TEST_DIR, 'node_modules/typescript'), 'junction');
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

  const addNodeTypes = () => {
    fs.mkdirSync(path.join(TEST_DIR, 'node_modules/@types'));
    fs.symlinkSync(path.dirname(resolvePackage('@types/node/package.json')), path.join(TEST_DIR, 'node_modules/@types/node'), 'junction');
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
    addNodeTypes();
    createTestFile('docs.config.ts', `import {fileURLToPath, URL} from 'node:url';
      export default {filesToCopy:[{source:fileURLToPath(new URL('./source file.md',import.meta.url)),destination:'docs/result.md'}]};`);
    await copyDocs(TEST_DIR);
    expect(process.exit).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs/result.md'), 'utf8')).toBe('original location');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('preserves helper module metadata for TypeScript and JavaScript', async () => {
    createTestFile('package.json', '{"type":"module"}');
    fs.mkdirSync(path.join(TEST_DIR, 'helpers'));
    createTestFile('helpers/source.md', 'adjacent helper asset');
    addNodeTypes();
    createTestFile('helpers/helper.ts', `import {fileURLToPath, URL} from 'node:url';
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

  test('copies to an existing directory and preserves unrelated scratch folders', async () => {
    createTestFile('package.json', '{"type":"commonjs"}');
    fs.mkdirSync(path.join(TEST_DIR, '.copy-docs-keep'));
    createTestFile('.copy-docs-keep/notes', 'user data');
    createTestFile('A & B.md', 'two teams');
    createTestFile('docs/A & B.md', 'stale');
    createTestFile('docs.config.js', 'leave me alone');
    createDocsConfig([{ source: 'A & B.md', destination: 'docs/' }]);
    await copyDocs(TEST_DIR);
    expect(process.exit).not.toHaveBeenCalled();
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs/A & B.md'), 'utf8')).toBe('two teams');
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs.config.js'), 'utf8')).toBe('leave me alone');
    expect(fs.readFileSync(path.join(TEST_DIR, '.copy-docs-keep/notes'), 'utf8')).toBe('user data');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual(['.copy-docs-keep']);
  });

  test('a throwing configuration leaves adjacent generated and handwritten files alone', async () => {
    createTestFile('docs.config.js', 'leave me alone');
    createTestFile('paths.ts', "export const label = 'fixture error';");
    createTestFile('paths.js', 'existing helper');
    createTestFile('docs.config.ts', "import {label} from './paths.js'; throw new Error(label); export default {filesToCopy:[]};");
    await copyDocs(TEST_DIR);
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(console.error).toHaveBeenCalledWith('Error copying documentation files:', 'fixture error');
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs.config.js'), 'utf8')).toBe('leave me alone');
    expect(fs.readFileSync(path.join(TEST_DIR, 'paths.js'), 'utf8')).toBe('existing helper');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test.each(['not-created/', 'source.md'])('stops on an invalid destination %s', async destination => {
    createTestFile('source.md', 'original');
    createTestFile('docs.config.js', 'existing');
    createDocsConfig([{ source: 'source.md', destination }, { source: 'source.md', destination: 'docs/later.md' }]);
    await copyDocs(TEST_DIR);
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(console.log).not.toHaveBeenCalledWith('Documentation files copied successfully!');
    expect(fs.existsSync(path.join(TEST_DIR, 'docs/later.md'))).toBe(false);
    expect(fs.existsSync(path.join(TEST_DIR, 'not-created'))).toBe(false);
    expect(fs.readFileSync(path.join(TEST_DIR, 'docs.config.js'), 'utf8')).toBe('existing');
    expect(fs.readFileSync(path.join(TEST_DIR, 'source.md'), 'utf8')).toBe('original');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('explains how to install a missing compiler and leaves no temporary state', async () => {
    fs.unlinkSync(path.join(TEST_DIR, 'node_modules/typescript'));
    createDocsConfig([]);
    await copyDocs(TEST_DIR);
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(console.error).toHaveBeenCalledWith('Error copying documentation files:', expect.stringContaining('npm install --save-dev typescript'));
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('requires a filesToCopy array', async () => {
    createTestFile('docs.config.ts', 'export default { filesToCopy: "file" };');
    await copyDocs(TEST_DIR);
    expect(process.exit).toHaveBeenCalledWith(1);
    expect(console.error).toHaveBeenCalledWith('Please add a filesToCopy array to your configuration');
    expect(fs.readdirSync(TEST_DIR).filter(name => name.startsWith('.copy-docs-'))).toEqual([]);
  });

  test('warns on incomplete entries and copies the remaining valid ones', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      createTestFile('source.md', 'content');
      createDocsConfig([{}, { source: 'source.md' }, { source: 'source.md', destination: 'docs/result.md' }]);
      await copyDocs(TEST_DIR);
      expect(process.exit).not.toHaveBeenCalled();
      expect(warning).toHaveBeenCalledTimes(2);
      expect(fs.readFileSync(path.join(TEST_DIR, 'docs/result.md'), 'utf8')).toBe('content');
    } finally {
      warning.mockRestore();
    }
  });

  test('exits with error if docs.config.ts is not found', async () => {
    await copyDocs(TEST_DIR);
    expect(console.error).toHaveBeenCalledWith('Error: docs.config.ts not found in current directory');
    expect(process.exit).toHaveBeenCalledWith(1);
  });
});
