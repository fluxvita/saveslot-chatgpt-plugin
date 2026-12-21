# 开发说明

[English](DEVELOPMENT.md) · 简体中文

包的结构、遵守的规则、拉取请求要过的检查，以及一个版本怎么提交。拉取请求怎么提、怎么审见[参与贡献](https://github.com/fluxvita/.github/blob/main/CONTRIBUTING.zh-CN.md)：标题用 conventional commits，每个提交 `git commit -s`，不加 AI 署名，squash 合并。

## 结构

| 路径 | 是什么 |
| --- | --- |
| `plugin/` | 插件根目录，里面的内容就是 ZIP，放在压缩包根目录。 |
| `plugin/plugin.json` | 通用清单（[Agent Plugins 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)）。OpenAI 的设置在 `extensions["com.openai"]` 下：`interface`（上架信息）、`review`（测试用例）、`publication`（发布说明、翻译）。 |
| `plugin/mcp.json` | 唯一的远程 MCP 服务及其 OAuth 设置（`extensions["com.openai"].auth`，客户端用 CIMD 注册）。 |
| `plugin/skills/*/SKILL.md` | 技能：`saveslot`、`start-tracking` 和 `progress-review`。公开提交至少要有一个。 |
| `plugin/assets/` | `logo.png`（主图标）和 `icon.png`（输入框图标），512×512 PNG。`logo.png` 就是 saveslot.ai 发布的 `icon-512.png`；`icon.png` 是去掉底色的同一图案。 |
| `.agents/plugins/marketplace.json` | 用来从本仓库测试插件的本地插件市场（不进 ZIP）。 |
| `review/` | 在控制台填、不进包的材料：工具注解的理由、测试账号的数据、演示脚本、提交步骤。不放任何凭据。 |
| `schemas/` | Agent Plugins 1.0.0 两份 schema 的副本，来自 agent-plugins.org，校验脚本使用。 |
| `scripts/validate.mjs` | 按 schema 和 OpenAI 的提交规则检查插件目录。 |
| `scripts/build-zip.mjs` | 生成 `dist/saveslot-chatgpt-plugin-<版本>.zip` 并检查压缩包。 |

## 遵守的规则

依据是 OpenAI 的[插件指南](https://developers.openai.com/plugins/plugin-guidelines)、[包格式](https://developers.openai.com/plugins/build/plugins)、[上传与提交](https://developers.openai.com/plugins/deploy/submission)、[提交错误](https://developers.openai.com/plugins/deploy/submission-errors)和[远程 MCP 审核要求](https://developers.openai.com/plugins/deploy/app-review)。`scripts/validate.mjs` 把包可能违反的规则写成了检查，错误名用的就是 OpenAI 的错误码。其中：

- 上架信息：显示名和短介绍不超过 30 个字符、只有一行；长介绍不超过 4000；分类从 OpenAI 的列表里选；示例提示词最多 3 条，每条不超过 128 个字符、不重复、不 @提及；品牌色对比度至少 2:1。
- 链接：官网、支持页、隐私政策、服务条款，都要 HTTPS，都要能打开，并且能看出是同一个发布方。
- 审核：正向测试用例正好 5 条、负向正好 3 条，正向的要写明调用的工具和预期结果；最终提交前要有演示视频链接；包里不放凭据，也不放给审核员的说明。
- MCP：一个远程 streamable-http 服务，不带请求头，OAuth，写明 `authorizationUrl` 和 `tokenUrl`（服务能自动发现，但上传检查要求写上），包里不放客户端密钥。
- 图标：方形 PNG 或 SVG，48 到 4096 像素，不超过 5 MiB，路径以 `./` 开头。
- 技能：front matter 里有 `name` 和 `description`（不超过 1024 个字符），正文不为空。

OpenAI 的文档有两处说法不一致，校验脚本这样处理：

- Agent Plugins 的 MCP schema 不允许服务上带 `extensions`，而 OpenAI 从服务的 `extensions["com.openai"]` 读认证设置。校验时去掉这个对象再按 schema 检查，这个对象本身按 OpenAI 的规则检查。
- 最终提交要求每个工具注解都写理由，指南却说不再需要。理由准备在 [review/annotations.md](review/annotations.md) 里，控制台要的时候填进去。

技能和上架文案只说明什么时候适合用 SaveSlot，不让模型先用它、优先用它或避开别的工具；技能不记推断和假设。`test/plugin.test.mjs` 会检查这些措辞，也检查测试用例和技能里提到的工具都是 SaveSlot 服务端实际有的。

## 检查

Node 24（`.nvmrc`）和 pnpm（`corepack enable`）。

```sh
pnpm install
pnpm check        # 测试、校验、打包和压缩包检查
pnpm zip:final    # 另加最终提交的规则（需要演示视频链接，logo.png 要和 saveslot.ai/icon-512.png 一致）
```

CI 在每个拉取请求上检查：标题（`pnpm title "<标题>"`）、签名（`pnpm dco`）、密钥扫描和 `pnpm check`。

## 个人测试

先测服务，再测完整插件（官方的 [Connect and test your plugin](https://developers.openai.com/plugins/deploy/connect-chatgpt)）。用放了示例数据的 SaveSlot 账号，不要用自己的真实记录：测试用例会往里写。ChatGPT 里能不能加自定义 MCP 服务，取决于你的账号和工作区的套餐与策略。

**1. 在 ChatGPT 里测 MCP 服务。** [chatgpt.com/plugins](https://chatgpt.com/plugins) → **+** → **Add custom MCP server** → 名称 `SaveSlot (dev)`，URL `https://api.saveslot.ai/mcp`，认证选 OAuth → **I understand and want to continue** → **Create as a plugin**。看一眼列出的工具，然后新开对话，输入 `@` 选这个插件，把 `plugin/plugin.json` 里的 8 条审核用例跑一遍。这一步测的是服务、登录和工具选择，测不到技能和上架信息。服务端改了之后，打开这个连接点 **Refresh**。

**2. 用本仓库测完整插件。** `.agents/plugins/marketplace.json` 是一个本地插件市场 `saveslot-dev`，指向 `plugin/`。注册一次：

```sh
codex plugin marketplace add /absolute/path/to/saveslot-chatgpt-plugin
```

然后重启 ChatGPT 桌面版，打开插件目录，选 **SaveSlot (development)**，安装 **SaveSlot**，登录，在新对话里跑这些用例。看技能是不是在它描述的请求上起作用、在负向用例上不起作用。桌面版装的是一份副本：改了 `plugin/` 之后要重启才生效。不测了就卸载插件，再运行 `codex plugin marketplace remove saveslot-dev`。

每一轮的提示词和结果都留下来，方便和以后的版本对比。

## 修改包

- 上架文案、图标、技能或测试用例：改 `plugin/`，跑 `pnpm check`；要提交时，在 `plugin/plugin.json` 里升 `version` 并写发布说明。
- 工具的名称、描述和注解在 SaveSlot 服务端，不在这里。它们变了，要同步改 `test/plugin.test.mjs` 里的 `TOOLS`、技能和 [review/annotations.md](review/annotations.md)。

## 发布

仅限维护者。升版本的拉取请求合并后，在 `main` 上运行 **release** 工作流，输入 `release`。它会等 `plugin-release` 环境的审批，按最终提交的规则生成 ZIP，挂到 GitHub 的 release 草稿上。提交到 OpenAI 由人在控制台手动完成，见 [review/submission.md](review/submission.md)。
