# `/airp` の利用例

議論、資料、要件を AIRP ドキュメントにまとめる。下の会話とパスは例示です。

## 会議が終わったので、結論をレポートにしたい

ログイン画面の改修を話し終えた。結論はまだチャットに散らばっている：

```text
/airp さっきのログイン画面改修の議論をレポートにまとめて。文書は日本語で。
```

`.docs/airp/20261229-login-redesign.airp.json` ができる。AIRP Renderer で開く。人に渡すときは HTML か Markdown を書き出す。

## 手元にメモがある

```text
/airp docs/login-redesign-notes.md をもとにレポートを書いて。
```

## 既存ドキュメントを、新しい結論で直したい

```text
/airp .docs/airp/20261229-login-redesign.airp.json を更新して。「先に電話番号ログイン」を決まった結論にして。
```

パスとファイル名はそのまま残る。
