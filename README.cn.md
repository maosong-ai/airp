# AIRP — AI Report Protocol（AI 报告协议）

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**让 AI 写出来的报告更省Token、更好读**

AI 生成的 Markdown 往往又平又散，阅读体验差。HTML 版式好看，但又长又费 Token。AIRP 的做法是：通过 SKill 生成一份 AIRP 标准格式的 JSON 文档，需要阅读时通过 **AIRP Renderer** 呈现为排版专业、观感精致的 HTML，需要分享时可以导出一份 HTML（可离线阅读）或 Markdown。

## 功能介绍

| 入口 | 能力 | 使用案例 |
| --- | --- | --- |
| **`/airp` Skill** | 面向任何场景与业务，把讨论、资料或需求写成一份结构清晰的 AIRP 报告或方案文档。 | [案例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/cn/airp.md) |
| **`/airp-remember` Skill** | 面向任何场景与业务，把AI聊天中途突然迸发的灵感、想法或未来计划，速记成备忘。 | [案例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/cn/airp-remember.md) |
| **`/airp-plan` Skill** | 面向软件开发，把讨论或指定资料收成一份给人看的方案：交代背景与现状，写清方案与改动面，分析限制、风险与未决。能够设计实施阶段和测试方案，测试默认按 TDD。 | [案例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/cn/airp-plan-build.md) |
| **`/airp-build` Skill** | 按 `/airp-plan` 写成的实施方案，分阶段推进交付：编写测试、落地实施、代码评审，并设计 git 提交方案。 | [案例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/cn/airp-plan-build.md) |
| **AIRP Renderer** | 通过 VS Code 扩展，将文档呈现为排版专业、观感精致的 HTML，需要分享时可以导出一份 HTML（可离线阅读）或 Markdown。 | — |

## 快速开始

### 1. 安装 VS Code / Cursor 扩展

VS Code 到 [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode) 安装 **AIRP Renderer**；Cursor 到 [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode) 安装。扩展 ID 都是 `airp.airp-renderer-vscode`。也可以在编辑器的扩展面板里按这个 ID 搜索。

打开任意 `*.airp.json` 就能读，也可以导出 HTML / Markdown。

### 2. 安装 Skill

只读别人已经写好的源文件，装扩展就够了。要让 AI 帮你写新报告时，再装 Skill：

```bash
npx skills add maosong-ai/airp
```

对话里输入 `/airp <主题>`，Skill 会生成 AIRP 文档（默认目录：`.docs/airp/`；新建文件名为 `YYYYMMDD-<slug>.airp.json`），再用扩展打开即可阅读。要指定文档语言或其它输出目录时，在同一条请求里说明即可。

---

## 变更记录

[变更记录](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## 许可证

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
