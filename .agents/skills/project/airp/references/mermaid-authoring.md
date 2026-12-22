# Mermaid 撰写（AIRP）

`mermaid` 与 `architectureOverview.overview` 的源码必须是合法 Mermaid，读者才能看到图。`validate-airp.mjs` / `airp-validate` **不**解析 Mermaid——源码不合法仍可能打印 `OK  validate`；HTML 导出（`airp-render`）会在该图位置显示页内错误块。

## 官方参考

- [语法参考](https://mermaid.js.org/intro/syntax-reference.html)
- [Flowchart](https://mermaid.js.org/syntax/flowchart.html) — 节点形状、边标签、特殊字符
- [时序图](https://mermaid.js.org/syntax/sequenceDiagram.html)

## Flowchart 硬规则

1. **标签含 `/`、`#`、逗号或不成对括号** — 使用带引号的矩形：`id["/airp Skill"]`。不要用斜杠形状 `id[/airp Skill]`（`/` 会切开词法）。
2. **Stadium** — 一律：`id@{ shape: stadium, label: "Label text" }`。
3. **节点内的路径/文件名** — 一律加引号：`D1["path/to/schemas/"]`。
4. **边标签含特殊字符** — 带引号的边：`A -->|"O(1) lookup"| B`。
5. **Subgraph 标题** — 避免裸 `]` / `[`；优先纯 ASCII，或在支持处使用带引号形式。
6. **保留字作节点 ID** — 不要裸用 `end` / `subgraph` / `graph`；改用 `endNode["end"]` 等。

## 时序图

- 参与者别名含 `/` 或括号通常没问题：`participant A as Agent (/airp)`。
- 消息文本含冒号/斜杠：若特殊字符把图弄坏，改用带引号的描述。

## 对照

| 差 | 好 |
|----|----|
| `SK1[/airp Skill]` | `SK1["/airp Skill"]` |
| `D1[path/to/foo]` | `D1["path/to/foo"]` |
| `id([/cmd])` | `id@{ shape: stadium, label: "/cmd" }` |
