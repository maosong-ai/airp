# 用户可见文案与多语言

适用于 `apps/renderer-vscode` 里给人看的字，以及该宿主写入 Output 的日志。阅读器壳与文档正文仍由 HTML 渲染器按文档语言处理，见 `registry://rules.renderer.rules.html-locale` 与 `registry://rules.renderer.rules.locale-format`。

## 结论

- 插件在 VS Code 窗口里给人看的字，一律跟编辑器显示语言。
- 注入阅读器的插件控件，同样跟编辑器显示语言。
- 阅读器壳与文档正文跟文档语言；打开文档成功后，插件壳语言保持编辑器语言。
- Output 日志正文，以及失败页里与 Output 同源的诊断正文，保持英文。
- 用户可见文案按 `registry://shared.terminology` 选词。

## 分流

| 表面 | 跟谁 | 语言包 | 回退 |
|------|------|--------|------|
| `package.json` 清单：扩展名、简介、命令标题、设置、Custom Editor 名称 | 编辑器语言 | `package.nls.*.json` | `package.nls.json` |
| 弹窗、Output 通道名 | 编辑器语言 | `l10n/bundle.l10n*.json` | `bundle.l10n.json` |
| 注入阅读器的插件控件、加载页、失败页外壳、Toast、Cursor 查找栏 | 编辑器语言 | `l10n/bundle.l10n*.json` | `bundle.l10n.json` |
| 阅读器壳、文档正文 | 文档语言 | HTML 渲染器 `html-locale` | 该渲染器自己的英文包 |
| Output 日志正文 | 固定英文 | 不走多语言 | — |
| 失败页诊断正文（与 Output 同源） | 固定英文 | 不走多语言 | — |

清单文案只覆盖 `package.json` 里用 `%键%` 写出的字。运行时字符串即使出现在 VS Code 窗口里，也走 `bundle.l10n`。

## 编辑器语言

- 语言由 VS Code / Cursor（或其他安装本插件的宿主）的显示语言决定，对应 `vscode.env.language`。
- 清单：`package.json` 用户可见字段写成 `%键%`；VS Code 按显示语言加载 `package.nls.{locale}.json`，缺文件或缺键回退 `package.nls.json`。
- 运行时与注入 UI：扩展宿主调用 `vscode.l10n.t`；VS Code 按显示语言精确匹配 `l10n/bundle.l10n.{locale}.json`，缺文件或缺键回退 `bundle.l10n.json`。
- webview 脚本不读 `package.nls`，也不调用 `vscode.l10n`。宿主先译好，再把字符串写入 HTML。
- 文档尚未打开、或解析失败拿不到文档语言时，插件壳仍用编辑器语言。

## 文档语言

阅读器壳（「真源参考」「本页目录」等）与文档正文跟文档敲定 locale。换语言 = 改文档后重新渲染。插件不把文档语言传给渲染管线，也不在打开成功后把插件壳改成文档语言。

`extraAppHeader`、`extraBody` 等宿主注入节点不属于阅读器壳，不进 html-locale。注入边界见 `registry://rules.renderer.rules.target-options`。

## 新增文案

新增或修改上表中的用户可见英文字符串时，同步对应语言包的全部现有 locale 文件。新增 Output 日志或诊断 `message` 时，保持英文。

## 维护

分流、回退或注入方式变更时，同步本文与实现。阅读器壳 key 仍只改 `registry://rules.renderer.rules.html-locale`。
