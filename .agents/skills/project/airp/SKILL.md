---
name: airp
description: >-
  skill 1.1.5 · schema 1.1.0 — 创建或更新恰好一份 AIRP `*.airp.json` 文档。
  用户提到 /airp、AIRP、airp.json 时使用。
license: MIT
disable-model-invocation: true
---

# /airp

创建或更新恰好一份 `*.airp.json`（`schemaVersion`：`"1.1.0"`）。字段与枚举以 `schemas/document.schema.json` 为准；本文件只覆盖工作流与硬规则。

## 契约

| | |
|---|---|
| **做** | 在**项目根**下创建或更新恰好一份 `.airp.json`（默认目录 `.docs/airp/`）；校验必须通过（schema + i18n + `@id` 文档内唯一） |
| **不做** | 改工作区其它文件；不渲染/导出 HTML/Markdown（由人使用 `airp-render`） |
| **替代写入** | 本会改其它文件的分析 / 计划 / diff，写入文档（如 `codeDiff`），不落真实编辑 |
| **对话** | 除该 `.airp.json` 外不输出正文 |

覆盖路径：`/airp --out <dir>`。

## 工作流（按序检查）

```
- [ ] 判定新建还是更新（用户点名已有 `*.airp.json` 或明确要求改某份 → 更新；否则新建）
- [ ] 更新：先阅读目标文件。新建：意图与受众（决定 meta.kind、叙事焦点、文档语言）
- [ ] 撰写或改写积木块（选 type）— references/block-authoring.md
- [ ] 若含 mermaid / architectureOverview — references/mermaid-authoring.md
- [ ] 新建对象批量生成 @id；已有对象保留原 @id — scripts/gen-airp-ids.mjs
- [ ] meta 时间戳与署名 — references/current-datetime.md
- [ ] 决定输出路径（新建：时间戳+slug；更新：保留原路径与文件名）
- [ ] 阅读 schemas/document.schema.json，写入文件
- [ ] 校验通过 — stdout 含 OK  validate
```

始终从 **skill 根**（含本 `SKILL.md` 的目录）运行脚本；输入/输出路径相对**项目根**或使用绝对路径。

## 硬规则

### `@id`

每个积木块与每个结构化对象都需要文档内唯一的 `@id`，匹配 `^[a-z0-9]{10}$`。纯字符串数组项（列表行、`meta.tags`、roadmap goals 等）不加 `@id`。业务键（如 `table.columns[].key`、`reqId`）不是 `@id`。

```bash
node scripts/gen-airp-ids.mjs 20
```

禁止手写；禁止留空并指望校验补上（校验不会补）。更新已有文档时，已有对象的 `@id` 保持不变；只给新增对象生成新句柄。

### 文案类型

| 类型 | 用途 | 约束 |
|------|------|------|
| `PlainString` | title / label / term / alt / 短 caption | 纯文案；不解析 markdown |
| `MarkdownString` | text / body / description / note | 仅行内：`**bold**` `*italic*` `~~strike~~` `` `code` `` `[label](url)`；禁止标题/列表/围栏/图片/HTML |

多段或列表内容用对应积木块；不要塞进同一个 `MarkdownString`。

### 文档语言

`i18n.locale` 只能取阅读器壳支持集合中的一个值：

`en-US` · `zh-CN` · `ja-JP` · `ko-KR` · `de-DE` · `fr-FR` · `ru-RU` · `es-ES` · `pt-BR` · `it-IT`

| 情况 | 取值 |
|------|------|
| 未指定 | 跟随对话语言（英语 → `en-US`） |
| `/airp --locale <code>` | 使用该 code（须在上表） |

### 路径与文件名

默认目录（相对**项目根**）：`.docs/airp/`

| 动作 | 规则 |
|------|------|
| **新建** | `<filename-timestamp>-<slug>.airp.json` |
| **更新** | 保留现有路径与文件名 |

- `<filename-timestamp>`：`node scripts/get-current-datetime.mjs --filename` 的 stdout（原样使用）。细则 → `references/current-datetime.md`
- `<slug>`：短 kebab ASCII 主题（`[a-z0-9-]+`，建议 ≤ 48）

示例：`.docs/airp/20260921-175819+0800-airp-skill.airp.json`

### meta（摘要）

Schema 要求 `title`、`kind` 与 `createdAt`。新建 / 更新时的 `created*` / `updated*` 以及时间戳命令 → `references/current-datetime.md`。

### 校验

需要 Node.js `>=20.19`。脚本优先使用 PATH 上的 `airp-validate`，否则 `npx @airp/validate-cli`。

```bash
node scripts/validate-airp.mjs <path/to/file.airp.json>
```

成功：stdout 含 `OK  validate`。失败则改到通过；禁止留下「尽力而为」的坏文件。

## Anti-patterns（必须避免）

- 新建时把输出目录里其它 `*.airp.json` 当模板（用户**明确**点名要跟随或更新的文档除外）
- 更新时另起新文件，或改写已有对象的 `@id` / `created*`
- 在对话里写长文、丢下半成品 `.airp.json`、或跳过校验
- 手写 / 留空 `@id`
- 真改仓库其它文件，而不是写入 `codeDiff` 等文档积木块
- 发明 schema 里没有的 `type`

## 索引

| 资源 | 路径 |
|------|------|
| Schema SSOT | `schemas/document.schema.json` |
| 积木块撰写 | `references/block-authoring.md` |
| Mermaid 撰写 | `references/mermaid-authoring.md` |
| 时间戳与署名 | `references/current-datetime.md` |
| 生成 `@id` | `scripts/gen-airp-ids.mjs` |
| 当前时间 | `scripts/get-current-datetime.mjs` |
| 校验入口 | `scripts/validate-airp.mjs` |
