# airp-remember 编写规则

本文件不参与 skill 执行。`SKILL.md` 和 `references/` 不得点名本文件。本文件只记录编写 skill 本身的规则。

## 其它

- 不要把 `airp` Skill 的说明书抄进本 Skill。写备忘时调用 `airp`，落盘按它自己的说明书做。正式文件默认落到 `.docs/airp-remember/`。
- `SKILL.md` 只让 `main-agent` 收集信息、派出、转述、交回。`references/remember.md` 放「记什么」和 `sub-agent` 的落盘、回报。
- 契约、交回两处短规则写在 `SKILL.md`。落盘短规则写在 `references/remember.md`，由 `sub-agent` 执行。
- `references/writing/` 只放写法总则和 6 个栏目文件。不搬测试驱动开发和评审目录。
- `SKILL.md` 放术语表，解释本 Skill 用到的名词。当前聊天上下文不含当前聊天框的内容，写在术语表里。不查找聊天文件路径。
- 栏目名和固定说法按文档语言写出同一意思。中文不是定死的。JSON 字段和积木类型不译。
