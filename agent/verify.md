# Verify @fjell/docs-template 1.0.50

## Reproduce from source

[Baseline 1.0.48 at e71f4639b694](https://github.com/fjellgrunn/docs-template/tree/e71f4639b694d12608ee5d645938cd41331168cd) · [Evidence file](https://github.com/fjellgrunn/docs-template/blob/e71f4639b694d12608ee5d645938cd41331168cd/tests/components/DocsApp.test.tsx)

Run source checks only from a clean, trusted checkout. An installed package may omit the test suite. The linked baseline predates this documentation package. Repeat the check on the installed version before claiming it passed there. Read the test file, fixtures, hooks and service requirements before running any commands. Installation may download dependencies and execute project build steps.

Use Node.js 24 and the source lockfile. Run npm test separately for broader coverage. Some full test scripts also run formatting or generate output.

```sh
npm ci
npx --no-install vitest run tests/components/DocsApp.test.tsx
```

## Test the consumer separately

The following is a proposed application exercise. The linked source check covers one part of the problem. It cannot certify the consuming application.

1. Check the installed template version and its documented exports. Generate a minimal demonstration in a fresh directory and build it there.
2. **Observe success.** The output includes the expected theme and the consumer can load its public styles from the packaged export.
3. **Break one assumption.** Try the clean consumer without the template source tree. Missing CLI files or implicit workspace imports must fail the check.
4. **Check the boundary.** Compare the npm release with the GitHub tag and current working branch. A tag alone cannot prove that a CLI is available to install.

Start with an assertion that fails for the intended reason. A missing tool, permission failure or skipped case cannot serve as that failure. Restore the correct implementation, repeat both checks and keep the failing fixture in the suite.

## Handoff

Provide the installed version, entry point used, consumer build status and one narrow-screen keyboard check.

Record the revision, runtime, command, exit status and skipped services. Separate the observed baseline, the observed application result and what remains unverified. Stop when the version or surface differs from the one reviewed. Request an updated source reference before proceeding.

[Integration](use.md) · [Machine contract](../FJELL_AGENT.json)
