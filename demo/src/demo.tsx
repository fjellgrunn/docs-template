import React from 'react'
import ReactDOM from 'react-dom/client'
import { DocsApp } from '../../src/components/DocsApp'
import { DocsConfig } from '../../src/types'
import '../../src/styles/base.css'

const demoConfig: DocsConfig = {
  projectName: 'Fjell Docs',
  basePath: '/',
  port: 3001,
  filesToCopy: [],
  branding: {
    theme: 'demo',
    tagline: 'React components for Markdown documentation',
    backgroundImage: '/pano.png', // Custom background image - can be overridden
    github: 'https://github.com/fjellgrunn/docs-template',
    npm: 'https://www.npmjs.com/package/@fjell/docs-template'
  },
  sections: [
    {
      id: 'overview',
      title: 'Overview',
      subtitle: 'Introduction to the template',
      file: '/demo-content/overview.md'
    },
    {
      id: 'features',
      title: 'Sections',
      subtitle: 'Navigation and Markdown files',
      file: '/demo-content/features.md'
    },
    {
      id: 'styling',
      title: 'Styling',
      subtitle: 'CSS and responsive layout',
      file: '/demo-content/styling.md'
    },
    {
      id: 'configuration',
      title: 'Configuration',
      subtitle: 'Setup and customization',
      file: '/demo-content/configuration.md'
    }
  ],
  version: {
    source: 'manual',
    value: '1.0.50'
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DocsApp config={demoConfig} />
  </React.StrictMode>
)
