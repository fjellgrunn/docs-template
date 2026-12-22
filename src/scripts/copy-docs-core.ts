import { execFileSync } from 'child_process';
import { basename, join, resolve } from 'path';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import { randomUUID } from 'crypto';
import { pathToFileURL } from 'url';
import type { DocsConfig } from '@fjell/docs-template';

interface CompileError extends Error {
  message: string;
}

export async function copyDocs(cwd?: string): Promise<void> {
  try {
    // Look for docs.config.ts in the current working directory
    const workingDir: string = cwd || process.cwd();
    const configPath: string = join(workingDir, 'docs.config.ts');

    if (!existsSync(configPath)) {
      console.error('Error: docs.config.ts not found in current directory');
      console.error('Please run this command from a directory containing docs.config.ts');
      process.exit(1);
    }

    console.log('Loading configuration from:', configPath);

    console.log('Compiling TypeScript configuration...');
    const tempDir = mkdtempSync(join(workingDir, '.copy-docs-'));
    const configJsPath = join(workingDir, `.copy-docs-${randomUUID()}.js`);
    let ownsConfig = false;
    let config: DocsConfig;
    try {
      let compiler: string;
      try {
        compiler = createRequire(join(resolve(workingDir), 'package.json')).resolve('typescript/bin/tsc');
      } catch {
        throw new Error('TypeScript is required. Install it locally with npm install --save-dev typescript.');
      }
      execFileSync(process.execPath, [compiler, configPath, '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--outDir', tempDir], { cwd: workingDir, stdio: 'pipe' });
      writeFileSync(configJsPath, readFileSync(join(tempDir, 'docs.config.js')), { flag: 'wx' });
      ownsConfig = true;
      ({ default: config } = await import(pathToFileURL(resolve(configJsPath)).href));
    } finally {
      if (ownsConfig) rmSync(configJsPath, { force: true });
      rmSync(tempDir, { recursive: true, force: true });
    }

    if (!config.filesToCopy || !Array.isArray(config.filesToCopy)) {
      console.error('Error: No filesToCopy configuration found in docs.config.ts');
      console.error('Please add a filesToCopy array to your configuration');
      process.exit(1);
    }

    console.log('Copying documentation files...');

    // Perform each copy operation
    for (const file of config.filesToCopy) {
      if (!file.source || !file.destination) {
        console.warn('Skipping invalid file configuration:', file);
        continue;
      }

      console.log(`Copying ${file.source} to ${file.destination}`);

      try {
        const source = resolve(workingDir, file.source);
        let destination = resolve(workingDir, file.destination);
        if (existsSync(destination) && statSync(destination).isDirectory()) destination = join(destination, basename(source));
        copyFileSync(source, destination);
      } catch (error) {
        const copyError = error as CompileError;
        console.error(`Failed to copy ${file.source} to ${file.destination}:`, copyError.message);
        process.exit(1);
      }
    }

    console.log('Documentation files copied successfully!');
  } catch (error) {
    const generalError = error as Error;
    console.error('Error copying documentation files:', generalError.message);
    process.exit(1);
  }
}
