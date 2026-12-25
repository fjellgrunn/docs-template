# Documentation template in TypeScript · @fjell/docs-template 1.0.50

A package author needs a repeatable way to prepare documentation pages with shared styling and configuration.

## Check the fit

The main Fjell website has its own build. Do not add this tool to applications that only consume data libraries.

Compare the npm release with the GitHub tag and current working branch. A tag alone cannot prove that a CLI is available to install.

## Locate the implementation

Look in the exact installed package directory selected by the consumer's lockfile. Multiple copies can coexist. The expected entry in the distributed project is `AGENTS.md`. If an older artifact has no guide, compare the version and revision with the [reference checkout](https://github.com/fjellgrunn/docs-template/tree/e71f4639b694d12608ee5d645938cd41331168cd). Use the matching guide as an external reference.

Check the installed version and integrity in the application's lockfile. A repository branch can predate the installed package.

## Start with the public surface

`DocsApp`, `renderDocsApp`

Check the actual npm export map, bundled CSS and copy-docs binary. Run the CLI only in a new sample project. Confirm that the documented navigation works and that the page can be used with a keyboard.

Find the relevant definitions in [the source map](api.md). Inspect [the source example or test](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx) for concrete argument shapes. Confirm imports with the package's own exports. Avoid paths inside an implementation just because an example can reach them from its source checkout.

## Ask for a bounded change

Check the installed template version and its documented exports. Generate a minimal demonstration in a fresh directory and build it there.

Keep application policy separate from what a library demonstrates. The output includes the expected theme and the consumer can load its public styles from the packaged export. Confirm the counterexample in [the verification guide](verify.md) before enabling the change.

## Give the agent a starting point

In a project-aware coding tool such as Claude Code, point to the exact installed directory. In ChatGPT, share the contract file, public declarations or cited test, and a small synthetic input. Omit customer data and credentials. Without a runner, ask for a test and label its result as predicted.

> Read the installed @fjell/docs-template manifest and FJELL_AGENT.json or the attached copies. State the revision and one reason to skip this dependency. Check the installed template version and its documented exports. Generate a minimal demonstration in a fresh directory and build it there. First propose a failing check. Try the clean consumer without the template source tree. Missing CLI files or implicit workspace imports must fail the check. Use only synthetic data. Ask before any external write or new service. Separate predictions from tests you actually ran. Provide the installed version, entry point used, consumer build status and one narrow-screen keyboard check.

[Read the machine contract](../FJELL_AGENT.json) · [Open the workflow](SKILL.md)
