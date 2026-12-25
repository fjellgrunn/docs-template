[![Fjell Docs Template · TypeScript. Shared documentation tools.](https://raw.githubusercontent.com/fjellgrunn/.github/852d51c72c2be6148576036a765d66b113c54f45/art/docs-template.jpg)](https://getfjell.com/components.html)

[Field guide](https://getfjell.com/components.html) · [Library map](https://getfjell.com/architecture.html) · [For agents](https://getfjell.com/agents.html)

# Fjell Docs Template

> Use the shared template to develop component documentation. Open the demo with a narrow viewport and a keyboard before proposing a layout change.

Shared documentation template for Fjell projects. Explore [the demo](demo) and [examples](examples) before changing the shared components. The public [Fjell field guide](https://getfjell.com/) has its own build.

## Development

Install the locked dependencies with `npm ci`. Run `npm run demo` to work on the demonstration and `npm run demo:build` to build it for review. Use the test, lint and typecheck scripts in [package.json](package.json) before a change.

## Consume the published template

Start at [AGENTS.md](AGENTS.md) or the [component contract](FJELL_AGENT.json). Use React 19 and React DOM 19 with a CSS-aware bundler. Pass a project-specific `DocsConfig` to the component helper. React runs hooks when rendering the element.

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

After building, run `node tests/packed-cli-smoke.mjs` to check the actual tarball in a disposable consumer, including the CLI, module exports, CSS assets, strict TypeScript resolution and React rendering.
