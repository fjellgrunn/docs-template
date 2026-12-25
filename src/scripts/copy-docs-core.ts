import { basename, join, resolve } from 'path';
import { copyFileSync, existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import type * as TypeScript from 'typescript';
import { pathToFileURL } from 'url';
import type { DocsConfig } from '@fjell/docs-template';

interface CompileError extends Error {
  message: string;
}

export async function copyDocs(cwd?: string): Promise<void> {
  try {
    // Look for docs.config.ts in the current working directory
    const workingDir: string = resolve(cwd || process.cwd());
    const configPath: string = join(workingDir, 'docs.config.ts');

    if (!existsSync(configPath)) {
      console.error('Error: docs.config.ts not found in current directory');
      console.error('Please run this command from a directory containing docs.config.ts');
      return process.exit(1);
    }

    console.log('Loading configuration from:', configPath);

    console.log('Compiling TypeScript configuration...');
    const tempDir = mkdtempSync(join(workingDir, '.copy-docs-'));
    let config: DocsConfig;
    try {
      let ts: typeof TypeScript;
      try {
        ts = createRequire(join(workingDir, 'package.json'))('typescript') as typeof TypeScript;
      } catch {
        throw new Error('TypeScript is required. Install it locally with npm install --save-dev typescript.');
      }
      // Compiled configurations are ESM even when the caller has type=commonjs.
      // Only the freshly created output directory belongs to this invocation.
      writeFileSync(join(tempDir, 'package.json'), '{"type":"module"}\n', { flag: 'wx' });
      const options: TypeScript.CompilerOptions = {
        outDir: tempDir, noEmitOnError: true, allowJs: true, target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
      };
      // Resolve the caller's visible ambient types, including when invoked with a relative cwd.
      const host = ts.createCompilerHost(options);
      host.getCurrentDirectory = () => workingDir;
      const program = ts.createProgram([configPath], options, host);
      let entry: string | undefined;
      const preserveSourceMeta: TypeScript.TransformerFactory<TypeScript.SourceFile> = context => source => {
        const originalJs = resolve(source.fileName)
          .replace(/\.mts$/, '.mjs').replace(/\.cts$/, '.cjs').replace(/\.tsx?$/, '.js');
        const visit: TypeScript.Visitor = node => {
          if (ts.isPropertyAccessExpression(node) && ts.isMetaProperty(node.expression) &&
              node.expression.keywordToken === ts.SyntaxKind.ImportKeyword && node.expression.name.text === 'meta') {
            if (node.name.text === 'url') return ts.factory.createStringLiteral(pathToFileURL(originalJs).href);
            if (node.name.text === 'filename') return ts.factory.createStringLiteral(originalJs);
            if (node.name.text === 'dirname') return ts.factory.createStringLiteral(resolve(originalJs, '..'));
          }
          return ts.visitEachChild(node, visit, context);
        };
        return ts.visitNode(source, visit) as TypeScript.SourceFile;
      };
      const result = program.emit(void 0, (name, text, bom, _error, sources) => {
        ts.sys.writeFile(name, text, bom);
        if (name.endsWith('.js') && sources?.some(source => resolve(source.fileName) === configPath)) entry = name;
      }, void 0, false, { before: [preserveSourceMeta] });
      const diagnostics = ts.getPreEmitDiagnostics(program).concat(result.diagnostics);
      if (result.emitSkipped || diagnostics.some(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error) || !entry) {
        throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
          getCanonicalFileName: name => name, getCurrentDirectory: () => workingDir, getNewLine: () => '\n',
        }) || 'TypeScript did not emit the configuration.');
      }
      ({ default: config } = await import(pathToFileURL(entry).href));
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }

    if (!config.filesToCopy || !Array.isArray(config.filesToCopy)) {
      console.error('Error: No filesToCopy configuration found in docs.config.ts');
      console.error('Please add a filesToCopy array to your configuration');
      return process.exit(1);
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
        if (source === destination) throw new Error('The source and destination are the same file.');
        if (/[\\/]$/.test(file.destination) && !existsSync(resolve(workingDir, file.destination))) {
          throw new Error('Destination directory does not exist.');
        }
        copyFileSync(source, destination);
      } catch (error) {
        const copyError = error as CompileError;
        console.error(`Failed to copy ${file.source} to ${file.destination}:`, copyError.message);
        return process.exit(1);
      }
    }

    console.log('Documentation files copied successfully!');
  } catch (error) {
    const generalError = error as Error;
    console.error('Error copying documentation files:', generalError.message);
    return process.exit(1);
  }
}
