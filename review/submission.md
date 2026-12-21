# Submitting to the OpenAI plugin directory

The steps follow [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission). Uploading, submitting and publishing are done by a person in the dashboard; nothing here uploads anything.

## Before the first submission

On the SaveSlot side:

- [ ] The MCP server advertises the annotations in [annotations.md](annotations.md) on every tool, and its tool descriptions and server instructions describe when to use each tool without telling the model to use SaveSlot first.
- [ ] Tool results return only what the request needs (no internal IDs, timestamps or diagnostics beyond the `ver` and `sv` needed to change a row; those are disclosed in the privacy policy).
- [ ] The listing URLs in `plugin/plugin.json` open: website, support, privacy policy, terms. The privacy policy covers what the plugin reads and writes, how long it is kept, and that data written through agents is not used for training.
- [ ] Every authorization response, including errors, carries `iss` (the server's metadata says it does).
- [ ] The review test account is ready ([test-account.md](test-account.md)).
- [ ] The demo recording is published and its URL is in `review.demo_recording_url` ([demo.md](demo.md)).

On the OpenAI side:

- [ ] The organization has completed business verification for the publisher name.
- [ ] The person submitting is an organization owner or has **Apps Management Write**.
- [ ] The project has global data residency (EU data residency projects cannot submit plugins with MCP servers).

## Steps

1. Test in ChatGPT: [chatgpt.com/plugins](https://chatgpt.com/plugins) → **Add custom MCP server** → `https://api.saveslot.ai/mcp`, OAuth → **Create as a plugin**. Run the eight test cases and check that the tools each positive case calls match its `tools_triggered`; correct the case where they differ.
2. Build the package: `pnpm zip:final` writes `dist/saveslot-chatgpt-plugin-<version>.zip` and checks it against the final submission rules.
3. [platform.openai.com/plugins](https://platform.openai.com/plugins) → **Upload new or existing plugin** → choose the verified developer identity → upload the ZIP.
4. **Metadata & Skills**: wait for the checks and the skill scan (up to two hours); fix findings in this repository and upload a new ZIP.
5. **MCPs** → **Connect**: complete domain verification (the token goes at `https://api.saveslot.ai/.well-known/openai-apps-challenge`, plain text, nothing else), authorize with all four permissions ticked (read, write, create slots and change their structure, delete records) so the scan lists every tool in [annotations.md](annotations.md), and wait for the tool scan. Fix findings on the server and **Rescan**.
6. **Review information → Review details**: check the imported test cases, enter the test account's sign-in details, and the annotation justifications from [annotations.md](annotations.md).
7. **Submit for review** and complete the policy attestations.
8. After approval, **Publish plugin**.

## Later versions

- Listing text, icons, skills or test cases: bump `version` in `plugin/plugin.json`, add the release notes, build and upload a new ZIP.
- Tool changes on the server: deploy, then **Rescan** (OpenAI also scans daily). The MCP server origin (`https://api.saveslot.ai`) cannot change for this plugin.
