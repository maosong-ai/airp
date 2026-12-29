# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Make AI-written reports cheaper in tokens, and easier to read**

AI-generated Markdown is often flat and scattered, and hard to read. HTML looks good, but it is long and token-heavy. AIRP’s approach: a Skill writes a JSON document in the AIRP standard format. When you need to read it, **AIRP Renderer** presents it as professionally laid-out, refined HTML. When you need to share, you can export HTML (readable offline) or Markdown.

## Features

| Entry | Capability | Use cases |
| --- | --- | --- |
| **`/airp` Skill** | For any scenario or line of work, turn discussion, source material, or requirements into a clearly structured AIRP report or plan document. | [Example](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/en/airp.md) |
| **`/airp-remember` Skill** | For any scenario or line of work, jot down as a memo a sudden spark, idea, or future plan that comes up midway through an AI chat. | [Example](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/en/airp-remember.md) |
| **`/airp-plan` Skill** | For software development, gather discussion or specified materials into a plan people can read: set out background and current state, write the plan and the scope of changes, and analyze limits, risks, and open questions. It can design implementation phases and a test plan; tests default to TDD. | [Example](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/en/airp-plan-build.md) |
| **`/airp-build` Skill** | Follow the implementation plan written by `/airp-plan`, and deliver in phases: write tests, carry out the implementation, do code review, and design a git commit plan. | [Example](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/en/airp-plan-build.md) |
| **AIRP Renderer** | Via the VS Code extension, present the document as professionally laid-out, refined HTML. When you need to share, export HTML (readable offline) or Markdown. | — |

## Quick start

### 1. Install the VS Code / Cursor extension

On VS Code, install **AIRP Renderer** from the [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode); on Cursor, install from [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). The extension ID is `airp.airp-renderer-vscode` in both cases. You can also search for this ID in the editor’s Extensions panel.

Open any `*.airp.json` to read it, or export HTML / Markdown.

### 2. Install the Skill

If you only open source files someone else already wrote, the extension is enough. When you want AI to write a new report for you, install the Skill:

```bash
npx skills add maosong-ai/airp
```

In chat, type `/airp <topic>`. The Skill generates an AIRP document (default folder: `.docs/airp/`; new files are named `YYYYMMDD-<slug>.airp.json`). Open it with the extension to read. To specify the document language or another output folder, say so in the same request.

---

## Changelog

[Changelog](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## License

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
