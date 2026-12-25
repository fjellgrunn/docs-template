# Source map · @fjell/docs-template 1.0.50

Resolve `@fjell/docs-template` in the consuming workspace. Check the exact export map, declarations and ESM entry point before generating an import.

## Start here

- [`DocsApp`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/src/components/DocsApp.tsx#L9) · declaration
- [`renderDocsApp`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/src/index.ts#L28) · declaration

Check the actual npm export map, bundled CSS and copy-docs binary. Run the CLI only in a new sample project. Confirm that the documented navigation works and that the page can be used with a keyboard.

Use these anchors to inspect the declarations and the relevant examples in a single revision. A file path is a reference for reading source. It does not grant a supported deep import. Confirm argument and return types before editing the caller.

## Read a check before implementing

- [`DocsApp`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx#L41)
- [`renders with basic configuration`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx#L84)
- [`loads successfully without sidebar header`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx#L96)
- [`loads documents for all sections`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx#L109)
- [`starts with first section as current`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx#L125)
- [`shows loading state initially`](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx#L132)

The [reference file](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx) comes from `e71f4639b694d12608ee5d645938cd41331168cd`. Its SHA-256 is `ee689f0e771caced09e02cadfbbd524af469e9c6a8c5447033a4afca3a5d779f`. Compare the complete file at that commit with the recorded bytes if there is a version discrepancy.

## Catch the wrong result

Try the clean consumer without the template source tree. Missing CLI files or implicit workspace imports must fail the check.

[Run the source checks](verify.md) · [Plan an integration](use.md)
