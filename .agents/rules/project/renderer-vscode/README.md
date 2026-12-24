# VS Code 渲染器规范（SSOT）

`apps/renderer-vscode` 宿主约定。细则在 [`rules/`](./rules/)。阅读器壳与文档语言见 `registry://rules.renderer`；包边界见 `registry://rules.package-boundaries`；术语见 `registry://shared.terminology`。

## 规则

| 域 | 何时读 | 文档 |
|----|--------|------|
| 用户可见文案与多语言 | 改插件清单、弹窗、注入阅读器的控件、加载/失败页、Toast、查找栏、Output 通道名或 Output 日志时 | [`rules/ui-locale.md`](./rules/ui-locale.md) |

## 维护

策略变更只改对应 `rules/*`；禁止在索引页复制长文。
