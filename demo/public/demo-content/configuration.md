# Configure a documentation site

Define a `DocsConfig` in your application and pass it to `renderDocsApp`. This example uses one Markdown file and a fixed version label.

```typescript
import type { DocsConfig } from '@fjell/docs-template'

export const config: DocsConfig = {
  projectName: 'Accounts API',
  basePath: '/',
  port: 3001,
  filesToCopy: [],
  branding: {
    theme: 'accounts',
    tagline: 'Create, read and update entries'
  },
  sections: [{
    id: 'queries',
    title: 'Queries',
    subtitle: 'Filter by account',
    file: '/docs/queries.md'
  }],
  version: { source: 'manual', value: '1.0.0' }
}
```

## Asset paths

In a Vite project deployed at the origin root, put the example file at `public/docs/queries.md`. Check that `/docs/queries.md` returns the file in the production build. For a site served under a subdirectory, include that prefix in the asset URL.

## Version label

Use `manual` for a literal version. With `package.json`, inject the package version into `window.__APP_VERSION__` during the build. The browser does not read the project manifest at runtime. For `env`, provide a public build value for the specified variable.

## Copying files

The `copy-docs` CLI loads `docs.config.ts` using the project’s TypeScript compiler. Each entry in `filesToCopy` has a literal source and destination. Create destination directories first. A copy can overwrite an existing file. Test in a disposable project before adopting it in a build.

## Content processing

Use `customContent` to provide a function for one section ID. It receives the source string before Markdown rendering. Check its output with a heading, a code block and an empty file.
