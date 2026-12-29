# AIRP — AI Report Protocol（AI レポートプロトコル）

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**AI が書いたレポートを、Token をより少なく、より読みやすく**

AI が生成した Markdown は平坦で散らばりがちで、読みにくい。HTML は見た目が整うが、長く Token も食う。AIRP のやり方はこうです。Skill で AIRP 標準形式の JSON ドキュメントを生成し、読むときは **AIRP Renderer** で組版が整い、見た目の美しい HTML として見せる。共有するときは HTML（オフラインでも読める）または Markdown を書き出せる。

## 機能紹介

| 入口 | できること | 利用例 |
| --- | --- | --- |
| **`/airp` Skill** | どんな場面・業務でも、議論、資料、要件を、構造のはっきりした AIRP レポートまたは計画ドキュメントにまとめる。 | [例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ja/airp.md) |
| **`/airp-remember` Skill** | どんな場面・業務でも、AIチャットの途中で突然浮かんだひらめき、考え、これからの予定を、メモとして素早く残す。 | [例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ja/airp-remember.md) |
| **`/airp-plan` Skill** | ソフトウェア開発向け。議論や指定資料を、人が読む計画にまとめる。背景と現状を書き、計画と変更範囲を明らかにし、制約、リスク、未決を分析する。実施フェーズとテスト計画を設計でき、テストは既定で TDD。 | [例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ja/airp-plan-build.md) |
| **`/airp-build` Skill** | `/airp-plan` が書いた実施計画に沿って、フェーズごとに納品を進める。テストを書き、実装し、コードレビューを行い、git のコミット計画を設計する。 | [例](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ja/airp-plan-build.md) |
| **AIRP Renderer** | VS Code 拡張で、ドキュメントを組版が整い見た目の美しい HTML として見せる。共有するときは HTML（オフラインでも読める）または Markdown を書き出せる。 | — |

## クイックスタート

### 1. VS Code / Cursor 拡張を入れる

VS Code では [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode) から **AIRP Renderer** を入れる。Cursor では [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode) から入れる。拡張 ID はどちらも `airp.airp-renderer-vscode`。エディタの拡張パネルでこの ID を検索してもよい。

任意の `*.airp.json` を開けば読める。HTML / Markdown の書き出しもできる。

### 2. Skill を入れる

すでに書かれたソースだけ読むなら、拡張だけで足りる。AI に新しいレポートを書かせたいときに、Skill を入れる：

```bash
npx skills add maosong-ai/airp
```

チャットで `/airp <テーマ>` と入力すると、Skill が AIRP ドキュメントを生成する（既定ディレクトリ：`.docs/airp/`。新規ファイル名は `YYYYMMDD-<slug>.airp.json`）。あとは拡張で開けば読める。ドキュメント言語や別の出力ディレクトリを指定したいときは、同じ依頼で伝えればよい。

---

## 変更履歴

[変更履歴](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## ライセンス

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
