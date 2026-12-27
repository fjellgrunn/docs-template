# @fjell/docs-template

Render Markdown sections in a React documentation site. The package includes a configurable navigation menu, CSS, a Vite configuration helper and the `copy-docs` command to copy files into a site build.

[npm 1.0.50](https://www.npmjs.com/package/@fjell/docs-template/v/1.0.50) · [Demo configuration](https://github.com/fjellgrunn/docs-template/blob/working/demo/src/demo.tsx) · [Example themes](https://github.com/fjellgrunn/docs-template/tree/working/examples/project-themes)

## Installation

```sh
npm install --save-exact @fjell/docs-template@1.0.50 react@19 react-dom@19
```

## Mount a documentation page

Use React 19 and React DOM 19 with a CSS-aware bundler. Pass a project-specific `DocsConfig` to the component helper. React runs hooks when rendering the element.

```tsx
import { createRoot } from 'react-dom/client'
import { renderDocsApp, type DocsConfig } from '@fjell/docs-template'
import '@fjell/docs-template/styles'

export function mount(target: HTMLElement, config: DocsConfig) {
  const root = createRoot(target)
  root.render(renderDocsApp(config))
  return () => root.unmount()
}
```

The stylesheet is also available at `@fjell/docs-template/dist/index.css`. Load it once in the browser build. The root JavaScript entry can be imported separately in Node.

If you use `createDocsViteConfig` from `@fjell/docs-template/config`, install compatible versions of Vite and `@vitejs/plugin-react` in your project. The packaged smoke test uses Vite 8.4.5 and plugin-react 5.2.0. Install TypeScript locally to use `copy-docs`. Only run the CLI in a trusted project with a reviewed configuration. The configuration contains executable code.

### Copying files

In a trusted checkout, `copy-docs` loads `docs.config.ts` with the project's local TypeScript compiler. The output lives in a fresh temporary directory inside the project. The command removes only this temporary build, including on compilation or import failure. Existing sibling JavaScript files stay in place.

Use literal paths for each `source` and `destination`. Spaces are allowed. A destination directory must already exist. A copy to a directory keeps the source file name. Like any documented copy to an existing file, it replaces that destination. Shell patterns, environment expansion and command options are unsupported. Use explicit file entries for a group of documents. Previously completed copies persist if a later operation fails.

After building, run `node tests/packed-cli-smoke.mjs` to check the actual tarball in a disposable consumer, including the CLI, module exports, CSS assets, strict TypeScript resolution and React rendering.


## Run the demo

From a clean checkout, run the following commands with Node.js 22 and npm.

```sh
npm ci
npm run demo
```

Open the URL printed by Vite. The demo loads four Markdown files from `demo/public/demo-content`. Select Configuration and reload the page. Confirm the matching section opens and the file request succeeds.

Use `npm run demo:build` to produce the static demo. Run `npm run typecheck`, `npm run lint`, `npm run build` and `npm test` to check a template change. The [Fjell documentation](https://getfjell.com/) uses a separate build.

[Agent instructions](https://github.com/fjellgrunn/docs-template/blob/working/AGENTS.md) · [Machine-readable guide](https://github.com/fjellgrunn/docs-template/blob/working/FJELL_AGENT.json)
