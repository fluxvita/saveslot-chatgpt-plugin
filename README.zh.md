# SaveSlot for ChatGPT

[English](README.md) · 简体中文

SaveSlot 的 ChatGPT 插件：提交到 OpenAI 插件目录（ChatGPT 和 Codex 共用）的那个包。它把 ChatGPT 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份。

插件由三部分组成，都在 [`plugin/`](plugin) 里：

- [`mcp.json`](plugin/mcp.json)：SaveSlot 的 MCP 服务 `https://api.saveslot.ai/mcp`，用 OAuth 登录。工具由 SaveSlot 服务端提供，本仓库不运行服务。
- [`skills/saveslot/SKILL.md`](plugin/skills/saveslot/SKILL.md)：什么时候适合用 SaveSlot，怎么查、怎么记、怎么改。
- [`skills/start-tracking/SKILL.md`](plugin/skills/start-tracking/SKILL.md)：用户要记一类新的东西时建好地方，有合适的 SaveSlot 内置指南就照它建。
- [`skills/progress-review/SKILL.md`](plugin/skills/progress-review/SKILL.md)：根据用户的记录做回顾、总结或计划。
- [`plugin.json`](plugin/plugin.json)：上架信息（名称、介绍、图标、链接）、审核测试用例和发布说明。

## 使用

插件上架后，在 ChatGPT 插件目录里找到 **SaveSlot**，连接并用 SaveSlot 账号登录。上架前也可以自己接：[chatgpt.com/plugins](https://chatgpt.com/plugins) → **Add custom MCP server** → `https://api.saveslot.ai/mcp`，选 OAuth。

然后问一句，比如「这个月吃饭花了多少？」或「午饭 12 美元，记到开销里」。

需要 SaveSlot 0.5 或更新的版本，`https://api.saveslot.ai/mcp` 已是。在 [app.saveslot.ai](https://app.saveslot.ai) 的「My agents」页面可以查看和撤销这个连接。

## 做什么、不做什么

- 只读写你接入的那个 SaveSlot 账号。
- 只记你说出来的，不记推断出来的；你只是在提问或假设时不写入。
- 每次修改都保留历史，可以撤销。你说要记一类新东西时，它直接建表，建完告诉你有哪些字段和单位，想改再说。
- 能列出等你决定的事项（冲突、等你确认的修改），也能找出一条记录来自你说过的哪句话。
- 数据源：你在 SaveSlot 里连接了某个应用或设备后，它能把这个数据源的表加进合适的 slot（只读），加完告诉你加了什么。它也能列出可以连接的数据源和各自的连接页面；连接由你自己完成。

## 隐私

见 [saveslot.ai/privacy](https://saveslot.ai/privacy)。

## 参与贡献

目录结构、检查和发布提交流程见 [DEVELOPMENT.zh.md](DEVELOPMENT.zh.md)；拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

[saveslot.ai/support](https://saveslot.ai/support) · support@saveslot.ai

## 许可证

Apache-2.0。SaveSlot 名称和标志是 FluxVita Corporation 的商标，不在许可证范围内，见[商标政策](https://github.com/fluxvita/saveslot/blob/main/TRADEMARKS.zh-CN.md)。
