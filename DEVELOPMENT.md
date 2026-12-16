# Developing the plugin

English · [简体中文](DEVELOPMENT.zh.md)

How the package is laid out, the rules it follows, the checks a pull request must pass, and how a version is submitted. How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## Layout

| Path | What it is |
| --- | --- |
| `plugin/` | The plugin root. Its contents are the ZIP, at the archive root. |
| `plugin/plugin.json` | The portable manifest ([Agent Plugins 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)). OpenAI settings are under `extensions["com.openai"]`: `interface` (the listing), `review` (test cases), `publication` (release notes, translations). |
| `plugin/mcp.json` | The one remote MCP server and its OAuth settings (`extensions["com.openai"].auth`, client registration by CIMD). |
| `plugin/skills/*/SKILL.md` | The skills: `saveslot`, `start-tracking` and `progress-review`. A public submission needs at least one. |
| `plugin/assets/` | `logo.png` (primary icon) and `icon.png` (composer icon), 512×512 PNG. `logo.png` is the file saveslot.ai publishes as `icon-512.png`; `icon.png` is the same mark without the ground. |
| `.agents/plugins/marketplace.json` | A local marketplace for testing the plugin from this repository (not part of the ZIP). |
| `review/` | What is entered in the dashboard rather than packaged: annotation justifications, the test account's data, the demo script, the submission steps. Never credentials. |
| `schemas/` | Copies of the two Agent Plugins 1.0.0 schemas, from agent-plugins.org, used by the validator. |
| `scripts/validate.mjs` | Checks a plugin directory against the schemas and OpenAI's submission rules. |
| `scripts/build-zip.mjs` | Builds `dist/saveslot-chatgpt-plugin-<version>.zip` and checks the archive. |

## The rules it follows

The sources are OpenAI's [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines), [package format](https://developers.openai.com/plugins/build/plugins), [upload and submit](https://developers.openai.com/plugins/deploy/submission), [submission errors](https://developers.openai.com/plugins/deploy/submission-errors) and [remote MCP review requirements](https://developers.openai.com/plugins/deploy/app-review). `scripts/validate.mjs` encodes the ones a package can break; its error names are OpenAI's codes. Among them:

- Listing: display name and short description at most 30 characters and one line; long description at most 4,000; category from OpenAI's list; up to three starter prompts of at most 128 characters, unique, without @mentions; brand colors with at least 2:1 contrast.
- Links: website, support, privacy policy and terms, all HTTPS. Each must open and name the same publisher.
- Review: exactly five positive and three negative test cases; positive ones name the tools and the expected result. A demo recording URL before final submission. No credentials or reviewer instructions in the package.
- MCP: one remote streamable-http server, no headers, OAuth with `authorizationUrl` and `tokenUrl` stated (the upload check asks for both, although discovery finds them) and without a client secret in the package.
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
pnpm zip:final    # also the final-submission rules (needs the demo recording URL, and logo.png must match saveslot.ai/icon-512.png)
```

CI runs on every pull request: the title (`pnpm title "<title>"`), the sign-offs (`pnpm dco`), a secrets scan and `pnpm check`.

## Testing it yourself

Test the server first, then the complete plugin ([Connect and test your plugin](https://developers.openai.com/plugins/deploy/connect-chatgpt)). Use a SaveSlot account with sample data, not your own records: the cases write to it. Custom MCP servers in ChatGPT are subject to your account's and workspace's plan and policies.

**1. The MCP server in ChatGPT.** [chatgpt.com/plugins](https://chatgpt.com/plugins) → **+** → **Add custom MCP server** → name `SaveSlot (dev)`, URL `https://api.saveslot.ai/mcp`, authentication OAuth → **I understand and want to continue** → **Create as a plugin**. Check the tools it lists, then in a new chat type `@`, pick the plugin and run the eight review cases in `plugin/plugin.json`. This tests the server, sign-in and tool choice, not the skill or the listing. After a server change, open the connection and select **Refresh**.

**2. The complete plugin, from this repository.** `.agents/plugins/marketplace.json` is a local marketplace, `saveslot-dev`, that points at `plugin/`. Register it once:

```sh
codex plugin marketplace add /absolute/path/to/saveslot-chatgpt-plugin
```

Then restart the ChatGPT desktop app, open the Plugins Directory, choose **SaveSlot (development)**, install **SaveSlot**, sign in, and run the cases in a new conversation. Check that the skill is used for the requests it describes and not for the negative ones. The app installs a copy: after changing `plugin/`, restart it to pick up the change. To stop, uninstall the plugin and run `codex plugin marketplace remove saveslot-dev`.

Keep the prompts and results of each run, so a later version can be compared with them.

## Changing the package

- Listing text, icons, skill or test cases: change `plugin/`, run `pnpm check`, and bump `version` in `plugin/plugin.json` with release notes when it is to be submitted.
- Tool names, descriptions or annotations live in the SaveSlot server, not here. When they change, update `TOOLS` in `test/plugin.test.mjs`, the skill and [review/annotations.md](review/annotations.md) to match.

## Releasing

Maintainers only. After the version bump is merged, run the **release** workflow on `main` with the input `release`. It waits for an approval in the `plugin-release` environment, builds the ZIP with the final-submission rules and attaches it to a draft GitHub release. Submitting it to OpenAI is done by hand in the dashboard; see [review/submission.md](review/submission.md).
