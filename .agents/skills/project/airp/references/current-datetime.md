# meta 时间戳与署名

`meta.createdAt` / `meta.updatedAt` 必须来自本 skill 脚本的**真实当前时间**。禁止猜测或手填时间戳。

## 新建 vs 更新

| 场景 | 写入 | 保持不变 |
|------|------|----------|
| **新建** `*.airp.json` | `meta.createdBy` + `meta.createdAt` | 不写 `updatedBy` / `updatedAt` |
| **修改**已有文件 | `meta.updatedBy` + `meta.updatedAt` | 保留现有 `createdBy` / `createdAt` |

Schema 还要求 `meta.title` 与 `meta.kind`；新建以及之后每次编辑后，`createdAt` 始终存在。

## 时间戳命令

从 **skill 根**（含 `SKILL.md` 的目录）运行：

| 模式 | 命令 | 用于 |
|------|------|------|
| **Meta**（默认） | `node scripts/get-current-datetime.mjs` | `meta.createdAt` / `meta.updatedAt` |
| **文件名** | `node scripts/get-current-datetime.mjs --filename` | 仅新文件名的前缀 |

**Meta** — 带毫秒与 `Z` 的 UTC ISO 8601：

`2026-06-16T09:13:12.345Z`

**文件名** — 本地墙钟 + UTC 偏移 `YYYYMMDD-HHmmss±HHmm`：

`20260921-175819+0800`

规则：

- 对应字段或文件名前缀，**原样**使用 stdout。
- 禁止混用模式：meta → 默认；文件名 → `--filename`。
- 命令失败、非零退出、或格式不对 → **停止**。

## 署名（`createdBy` / `updatedBy`）

格式：两者都已知时用 `Name <email>`；否则只用名字。

每次写入时按顺序解析一次：

1. 分别读取 git config（**不要**用 `git var GIT_AUTHOR_IDENT`）：

   ```bash
   git config user.name
   git config user.email
   ```

   若 email 非空，用 `"Name <email>"`；否则只用名字。

2. 若没有 git、不是仓库、或任一条命令失败：用操作系统登录名（Unix：`$USER` / `id -un`；Windows：`%USERNAME%`）。

新建时写 `createdBy`；修改时写 `updatedBy`。
