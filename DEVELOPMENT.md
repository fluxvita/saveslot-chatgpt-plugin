# Developing the plugin

English · [简体中文](DEVELOPMENT.zh.md)

How the package is laid out, the rules it follows, the checks a pull request must pass, and how a version is submitted. How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## Layout

| Path | What it is |
| --- | --- |
| `plugin/` | The plugin root. Its contents are the ZIP, at the archive root. |
| `plugin/plugin.json` | The portable manifest ([Agent Plugins 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)). OpenAI settings are under `extensions["com.openai"]`: `interface` (the listing), `review` (test cases), `publication` (release notes, translations). |
| `plugin/mcp.json` | The one remote MCP server and its OAuth settings (`extensions["com.openai"].auth`, client registration by CIMD). |
| `plugin/skills/saveslot/SKILL.md` | The skill. A public submission needs at least one. |
| `plugin/assets/` | `logo.png` (primary icon) and `icon.png` (composer icon), 512×512 PNG. |
| `review/` | What is entered in the dashboard rather than packaged: annotation justifications, the test account's data, the demo script, the submission steps. Never credentials. |
| `schemas/` | Copies of the two Agent Plugins 1.0.0 schemas, from agent-plugins.org, used by the validator. |
| `scripts/validate.mjs` | Checks a plugin directory against the schemas and OpenAI's submission rules. |
| `scripts/build-zip.mjs` | Builds `dist/saveslot-chatgpt-plugin-<version>.zip` and checks the archive. |

## The rules it follows

The sources are OpenAI's [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines), [package format](https://developers.openai.com/plugins/build/plugins), [upload and submit](https://developers.openai.com/plugins/deploy/submission), [submission errors](https://developers.openai.com/plugins/deploy/submission-errors) and [remote MCP review requirements](https://developers.openai.com/plugins/deploy/app-review). `scripts/validate.mjs` encodes the ones a package can break; its error names are OpenAI's codes. Among them:

- Listing: display name and short description at most 30 characters and one line; long description at most 4,000; category from OpenAI's list; up to three starter prompts of at most 128 characters, unique, without @mentions; brand colors with at least 2:1 contrast.
- Links: website, support, privacy policy and terms, all HTTPS. Each must open and name the same publisher.
- Review: exactly five positive and three negative test cases; positive ones name the tools and the expected result. A demo recording URL before final submission. No credentials or reviewer instructions in the package.
- MCP: one remote streamable-http server, no headers, OAuth without a client secret in the package.
- Icons: square PNG or SVG, 48 to 4,096 pixels, at most 5 MiB, paths starting with `./`.
- Skills: front matter with `name` and `description` (at most 1,024 characters), a non-empty body.

Two differences between OpenAI's pages, and how the validator handles them:

- The Agent Plugins MCP schema allows no `extensions` on a server, while OpenAI reads a server's authentication from `extensions["com.openai"]`. The validator checks the schema without that object and checks the object against OpenAI's rules.
- Final submission asks for a justification of each tool annotation, while the guidelines say justifications are no longer required. They are prepared in [review/annotations.md](review/annotations.md) and entered when the dashboard asks for them.

The skill and the listing describe when SaveSlot fits; they do not tell the model to use it first, to prefer it, or to avoid other tools, and the skill does not record guesses or hypotheticals. `test/plugin.test.mjs` checks this wording, and that the test cases and the skill name only tools the SaveSlot server has.

## Checks

Node 24 (`.nvmrc`) and pnpm (`corepack enable`).

```sh
pnpm install
pnpm check        # tests, validation, ZIP build and archive check
pnpm zip:final    # also the final-submission rules (needs the demo recording URL)
```

CI runs on every pull request: the title (`pnpm title "<title>"`), the sign-offs (`pnpm dco`), a secrets scan and `pnpm check`.

## Changing the package

- Listing text, icons, skill or test cases: change `plugin/`, run `pnpm check`, and bump `version` in `plugin/plugin.json` with release notes when it is to be submitted.
- Tool names, descriptions or annotations live in the SaveSlot server, not here. When they change, update `TOOLS` in `test/plugin.test.mjs`, the skill and [review/annotations.md](review/annotations.md) to match.

## Releasing

Maintainers only. After the version bump is merged, run the **release** workflow on `main` with the input `release`. It waits for an approval in the `plugin-release` environment, builds the ZIP with the final-submission rules and attaches it to a draft GitHub release. Submitting it to OpenAI is done by hand in the dashboard; see [review/submission.md](review/submission.md).
