# Using @fjell/docs-template 1.0.50 with an agent

A package author needs a repeatable way to prepare documentation pages with shared styling and configuration.

**Read first.** Open [FJELL_AGENT.json](FJELL_AGENT.json) beside this file. Check `distribution` against the application before selecting `DocsApp`, `renderDocsApp`. Check the installed version and integrity in the application's lockfile. A repository branch can predate the installed package.

Check the actual npm export map, bundled CSS and copy-docs binary. Run the CLI only in a new sample project. Confirm that the documented navigation works and that the page can be used with a keyboard.

**Skip it when appropriate.** The main Fjell website has its own build. Do not add this tool to applications that only consume data libraries.

**First test.** Try the clean consumer without the template source tree. Missing CLI files or implicit workspace imports must fail the check.

Choose the [API references](agent/api.md), [integration guide](agent/use.md), [verification steps](agent/verify.md) or [task instructions](agent/SKILL.md). Use the source instructions only in a matching checkout. This guidance grants no access or permission to change a service.
