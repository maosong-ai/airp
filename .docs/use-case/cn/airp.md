# `/airp` 使用案例

把讨论、资料或需求写成一份 AIRP 文档。下面的对话和路径都是示意。

## 刚开完会，要把结论收成报告

登录页改版刚讨论完，结论还散在聊天里：

```text
/airp 把刚才关于登录页改版的讨论写成一份报告。文档用中文。
```

生成 `.docs/airp/20261229-login-redesign.airp.json`。用 AIRP Renderer 打开；要发给别人时，导出 HTML 或 Markdown。

## 手头有一份笔记

```text
/airp 根据 docs/login-redesign-notes.md 写一份报告。
```

## 已有文档，要按新结论改一版

```text
/airp 更新 .docs/airp/20261229-login-redesign.airp.json，把「先做手机号登录」改成已经定下的结论。
```

路径和文件名保持不变。
