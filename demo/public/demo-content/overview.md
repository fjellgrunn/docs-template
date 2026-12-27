# Publish Markdown with React

`@fjell/docs-template` loads Markdown files and renders the selected section with a header and navigation. Your project supplies the files and their URLs. A static server can serve the built application.

## Run this example

Use Node.js 22 and npm. In the repository root, run the following commands.

```sh
npm ci
npm run demo
```

Vite serves the demo on port 3001 by default. Choose **Sections** to see how the menu relates to the Markdown files.

## Add a page

1. Create `demo/public/demo-content/queries.md` with a heading and a small query.
2. Add a section in `demo/src/demo.tsx` with an ID, title, subtitle and the URL `/demo-content/queries.md`.
3. Open the new menu entry. Verify the response is the Markdown file and refresh the URL to test the saved selection.

## Build for a static server

Run `npm run demo:build`. Serve the contents of `demo/dist` and check the Markdown, CSS and image URLs at the deployment path. The development server can hide errors in subdirectory URLs.
