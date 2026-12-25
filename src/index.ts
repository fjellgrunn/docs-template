import { createElement } from 'react'

export { DocsApp } from './components/DocsApp.js'
export { Header } from './components/Header.js'
export { Navigation } from './components/Navigation.js'
export { ContentRenderer } from './components/ContentRenderer.js'
export { Layout } from './components/Layout.js'

export {
  loadDocument,
  processContent,
  extractSection,
  extractMultipleSections,
  createGettingStartedContent
} from './utils/contentLoader.js'

export type {
  DocsConfig,
  DocsAppProps,
  DocumentSection,
  BrandingConfig,
  VersionConfig,
  VitePluginConfig
} from './types/index.js'

import { DocsApp } from './components/DocsApp.js'
import type { DocsConfig } from './types/index.js'

// Utility function to render the docs app
export const renderDocsApp = (config: DocsConfig) => {
  return createElement(DocsApp, { config })
}
