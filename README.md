# SaveSlot for ChatGPT

English · [简体中文](README.zh.md)

The SaveSlot plugin for ChatGPT: the package that is submitted to the OpenAI plugin directory, shared by ChatGPT and Codex. It connects ChatGPT to [SaveSlot](https://saveslot.ai), the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use.

The plugin has three parts, all in [`plugin/`](plugin):

- [`mcp.json`](plugin/mcp.json): the SaveSlot MCP server, `https://api.saveslot.ai/mcp`, with OAuth sign-in. The tools themselves are served by SaveSlot; this repository does not run a server.
- [`skills/saveslot/SKILL.md`](plugin/skills/saveslot/SKILL.md): when SaveSlot fits and how to read, record and correct with it.
- [`skills/start-tracking/SKILL.md`](plugin/skills/start-tracking/SKILL.md): set up a new kind of record when the user asks for one, from SaveSlot's built-in guides when one fits.
- [`skills/progress-review/SKILL.md`](plugin/skills/progress-review/SKILL.md): a review, recap or plan built on the user's records.
- [`plugin.json`](plugin/plugin.json): the listing (name, descriptions, icons, links), the review test cases and the release notes.

## Use it

Once the plugin is published, find **SaveSlot** in the ChatGPT plugin directory, connect it and sign in with your SaveSlot account. Until then, you can connect the server yourself: [chatgpt.com/plugins](https://chatgpt.com/plugins) → **Add custom MCP server** → `https://api.saveslot.ai/mcp`, OAuth.

Then ask, for example, "How much did I spend on food this month?" or "Lunch was $12, add it to my expenses."

It needs SaveSlot 0.5 or later, which `https://api.saveslot.ai/mcp` runs. You can see and revoke the connection on the My agents page at [app.saveslot.ai](https://app.saveslot.ai).

## What it does and does not do

- It reads and writes only the SaveSlot account you connect.
- It records what you say, not what it infers, and it does not write when you are only asking or supposing.
- Changes keep their history and can be undone. When you ask to track something new, it creates the tables and then tells you their fields and units, so you can ask for changes.
- It can show what waits for you to decide (a conflict, a change awaiting your OK) and find the words you said that a record came from.
- Data sources: when you have connected an app or device to SaveSlot, it can add that source's tables to the slot they fit, read-only, and tell you what it added. It can also list the sources you can connect and the page where you connect each; connecting is yours to do.

## Privacy

See [saveslot.ai/privacy](https://saveslot.ai/privacy).

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for the layout, the checks and how a release is submitted, and [CONTRIBUTING](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

[saveslot.ai/support](https://saveslot.ai/support) · support@saveslot.ai

## License

Apache-2.0. The SaveSlot name and logo are trademarks of FluxVita Corporation and are not covered by the license; see the [trademark policy](https://github.com/fluxvita/saveslot/blob/main/TRADEMARKS.md).
