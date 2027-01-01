---
name: airp
description: >-
  skill 1.4.0 · schema 1.1.0 — 创建或更新恰好一份 AIRP `*.airp.json` 文档。
  用户要求写或改 AIRP 文档、提到 /airp 或 airp.json，或其它 Skill 需要落盘 AIRP 文档时使用。
license: MIT
---

# /airp

创建或更新恰好一份 `*.airp.json`（`schemaVersion`：`"1.1.0"`）。本 Skill 只写这一版。字段与枚举以 `schemas/compact.schema.json` 为准；按需查阅对应定义，不通读。本文件只覆盖工作流与硬规则。

其它 Skill 调用本 Skill 时：调用方决定写什么、新建还是更新、正式路径落在哪；本 Skill 只做准备草稿、选积木块、校验和收尾。

## 契约

| | |
|---|---|
| **做** | 先跑准备脚本；直接打开它打印的工作副本；用 `write-airpwork.mjs` 写入同一路径；再跑收尾脚本。正式交付物是恰好一份校验通过的 `*.airp.json` |
| **不做** | 改项目里其它文件；读正式 `*.airp.json`；手写 `schemaVersion`、时间与署名；用文件编辑工具写工作副本 |
| **输出** | 除工作副本路径、收尾结果与必要诊断外不输出正文 |

## 工作流（按序检查）

```
- [ ] 判定新建还是更新（用户或调用方点名已有 `*.airp.json` 或明确要求改某份 → 更新；否则新建）
- [ ] 确定当前项目位置。用 skill 根下的准备脚本，调用时工作目录是当前项目位置。更新时传入正式文件路径。工作目录未指定时用默认目录
- [ ] 准备脚本非零退出则停止，把 stderr 交给用户或调用方
- [ ] 只改脚本打印的工作副本路径。需要查看时直接打开该路径。用 `write-airpwork.mjs` 从 stdin 整份写入，内容写成单行 JSON
- [ ] 撰写或改写积木块（选 type）— references/block-authoring.md
- [ ] 若含 mermaid / architectureOverview — references/mermaid-authoring.md
- [ ] 新建：正式路径是当前项目的 `.docs/airp/YYYYMMDD-<slug>.airp.json`；用户点名了路径则用点名的路径（日期戳见「路径与文件名」）
- [ ] 更新：正式路径保持用户或调用方点名的原路径与文件名
- [ ] 运行收尾脚本，传入工作副本路径与正式文件路径
- [ ] 成功：stdout 含 `OK  validate`。业务字段失败：按诊断用 `write-airpwork.mjs` 重写同一工作副本后再收尾。盖章字段失败：不要改工作副本。其它非零退出：停止，把 stderr 交给用户或调用方
```

用 **skill 根**（含本 `SKILL.md` 的目录）找到脚本。调用脚本时，工作目录是当前项目位置。把正式文件路径和工作副本路径交给脚本。

```bash
node <skill-root>/scripts/prepare-airp.mjs
node <skill-root>/scripts/prepare-airp.mjs .docs/airp/<existing>.airp.json
node <skill-root>/scripts/prepare-airp.mjs --work-dir <dir>
node <skill-root>/scripts/write-airpwork.mjs <airpwork.json>
node <skill-root>/scripts/finish-airp.mjs <airpwork.json> .docs/airp/<file>.airp.json
node <skill-root>/scripts/create-datetime.mjs
```

写入工作副本时，把单行业务 JSON 经 stdin 交给写入脚本：

```bash
node <skill-root>/scripts/write-airpwork.mjs .tmp/airp/<stamp>.airpwork.json <<'AIRPWORK'
{"meta":{"title":"Demo","kind":"generic"},"i18n":{"locale":"zh-CN"},"blocks":[]}
AIRPWORK
```

## 硬规则

### 工作副本

- 键名与 compact 说明书中的业务字段相同。只写业务字段
- `i18n.locale` 由模型按「文档语言」填写
- 工作副本不是交付物
- 写入只用 `write-airpwork.mjs`。每次改动整份重写。内容写成单行 JSON

### 文案类型

| 类型 | 用途 | 约束 |
|------|------|------|
| `PlainString` | title / label / term / alt / 短 caption | 纯文案；不解析 markdown |
| `MarkdownString` | text / body / description / note | 仅行内：`**bold**` `*italic*` `~~strike~~` `` `code` `` `[label](url)`；禁止标题/列表/围栏/图片/HTML |

多段或列表内容用对应积木块；不要塞进同一个 `MarkdownString`。

### 文档语言

`i18n.locale` 只能取阅读器壳支持集合中的一个值：

`en-US` · `zh-CN` · `ja-JP` · `ko-KR` · `de-DE` · `fr-FR` · `ru-RU` · `es-ES` · `pt-BR` · `it-IT`

用户指定语言时，把语言名、`--locale` 后的值或其它说法映射到上表 code（`中文` / `zh-CN` → `zh-CN`）。

| 情况 | 取值 |
|------|------|
| 用户指定了语言，且能对上表 | 用对应 code |
| 用户指定了语言，但对不上表 | 停止，不写文档 |
| 用户没指定，对话语言能对上表 | 用对应 code（中文 → `zh-CN`，英语 → `en-US`，日语 → `ja-JP`，其余同理） |
| 用户没指定，对话语言对不上表 | `en-US` |

正文语言与敲定的 `i18n.locale` 一致。

### 路径与文件名

先确定当前项目位置。用户没点名路径时，正式文件放到当前项目的 `.docs/airp/`。用户点名了路径，用点名的路径。把路径交给脚本。

未指定目录时，使用下列默认目录：

| 用途 | 默认目录 |
|------|----------|
| 正式 `*.airp.json` | 当前项目的 `.docs/airp/` |
| 工作副本与盖章临时文件 | 当前项目的 `.tmp/airp/` |

另有指定目录时，使用指定目录。工作目录另有指定时，准备脚本传入 `--work-dir <dir>`。

| 动作 | 规则 |
|------|------|
| **新建** | `YYYYMMDD-<slug>.airp.json` |
| **更新** | 保留现有路径与文件名 |

新建正式文件名使用本地墙钟日期前缀。用 skill 根下的脚本：

```bash
node <skill-root>/scripts/create-datetime.mjs
```

默认输出 `YYYYMMDD`，例如 `20261222`。其它掩码见 `scripts/create-datetime.mjs --help`。

规则：

- 新文件名前缀**原样**使用 stdout。
- 命令失败、非零退出、或格式不对 → **停止**。
- 不要用该命令给 `meta` 填时间。`createdAt` / `updatedAt` / `createdBy` / `updatedBy` 由收尾脚本写入。
- `<slug>`：短 kebab ASCII 主题（`[a-z0-9-]+`，建议 ≤ 48）

示例：当前项目的 `.docs/airp/20261222-airp-skill.airp.json`

## Anti-patterns（必须避免）

- 新建时把输出目录里其它 `*.airp.json` 当模板（用户或调用方**明确**点名要跟随或更新的文档除外）
- 丢下半成品工作副本，或在收尾失败后改正式文件
- 用文件编辑工具写或改工作副本
- 发明 schema 里没有的 `type`
- 把其它 `schemaVersion` 的文档改写成 `"1.1.0"`

## 索引

| 资源 | 路径 |
|------|------|
| 模型说明书 | `schemas/compact.schema.json` |
| 积木块撰写 | `references/block-authoring.md` |
| Mermaid 撰写 | `references/mermaid-authoring.md` |
