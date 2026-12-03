# SaveSlot for ChatGPT

[English](README.md) · 简体中文

SaveSlot 的 ChatGPT 插件：提交到 OpenAI 插件目录（ChatGPT 和 Codex 共用）的那个包。它把 ChatGPT 接到 [SaveSlot](https://saveslot.ai)：你长期记录的开销、训练、预算、进度和其他想跟踪的事，所有 Agent 共用一份。

插件由三部分组成，都在 [`plugin/`](plugin) 里：

- [`mcp.json`](plugin/mcp.json)：SaveSlot 的 MCP 服务 `https://api.saveslot.ai/mcp`，用 OAuth 登录。工具由 SaveSlot 服务端提供，本仓库不运行服务。
- [`skills/saveslot/SKILL.md`](plugin/skills/saveslot/SKILL.md)：什么时候适合用 SaveSlot，怎么查、怎么记、怎么改。
- [`skills/start-tracking/SKILL.md`](plugin/skills/start-tracking/SKILL.md)：经用户同意，开始记一类新的东西。
- [`skills/progress-review/SKILL.md`](plugin/skills/progress-review/SKILL.md)：根据用户的记录做回顾、总结或计划。
- [`plugin.json`](plugin/plugin.json)：上架信息（名称、介绍、图标、链接）、审核测试用例和发布说明。

## 使用

插件上架后，在 ChatGPT 插件目录里找到 **SaveSlot**，连接并用 SaveSlot 账号登录。上架前也可以自己接：[chatgpt.com/plugins](https://chatgpt.com/plugins) → **Add custom MCP server** → `https://api.saveslot.ai/mcp`，选 OAuth。

然后问一句，比如「这个月吃饭花了多少？」或「午饭 12 美元，记到开销里」。

在 [app.saveslot.ai](https://app.saveslot.ai) 的 Agent 页面可以查看和撤销这个连接。

## 做什么、不做什么

- 只读写你接入的那个 SaveSlot 账号。
- 只记你说出来的，不记推断出来的；你只是在提问或假设时不写入。
- 每次修改都保留历史，可以撤销；新建表要你同意草稿后才创建。

## 隐私

见 [saveslot.ai/privacy](https://saveslot.ai/privacy)。

## 参与贡献

目录结构、检查和发布提交流程见 [DEVELOPMENT.zh.md](DEVELOPMENT.zh.md)；拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)。

## 支持

[saveslot.ai/support](https://saveslot.ai/support) · support@saveslot.ai

## 许可证

Apache-2.0。SaveSlot 名称和标志是 Fluxvita Corporation 的商标，不在许可证范围内，见[商标政策](https://github.com/fluxvita/saveslot/blob/main/TRADEMARKS.zh-CN.md)。
