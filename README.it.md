# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Report scritti dall’IA che usano meno Token e si leggono meglio**

Il Markdown generato dall’IA è spesso piatto e sparso, e si legge male. L’HTML ha un bel layout, ma è lungo e consuma Token. L’approccio di AIRP: uno Skill genera un documento JSON nel formato standard AIRP. Quando serve leggerlo, **AIRP Renderer** lo presenta come HTML con impaginazione professionale e aspetto curato. Quando serve condividerlo, si può esportare HTML (leggibile offline) o Markdown.

## Funzionalità

| Ingresso | Capacità | Casi d’uso |
| --- | --- | --- |
| **Skill `/airp`** | Per qualsiasi scenario e ambito: trasformare discussione, materiali o requisiti in un report AIRP o un documento di piano dalla struttura chiara. | [Esempio](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/it/airp.md) |
| **Skill `/airp-remember`** | Per qualsiasi scenario e ambito: annotare al volo un’ispirazione, un’idea o un piano futuro emersi a metà chat IA, come un promemoria. | [Esempio](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/it/airp-remember.md) |
| **Skill `/airp-plan`** | Per lo sviluppo software: raccogliere la discussione o i materiali indicati in un piano per le persone. Esporre contesto e stato attuale, scrivere con chiarezza il piano e il perimetro delle modifiche, analizzare limiti, rischi e punti aperti. Può progettare le fasi di attuazione e un piano di test; i test seguono TDD per impostazione predefinita. | [Esempio](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/it/airp-plan-build.md) |
| **Skill `/airp-build`** | Seguire il piano di attuazione scritto da `/airp-plan` e consegnare a fasi: scrivere i test, attuare, fare la revisione del codice e progettare un piano di commit git. | [Esempio](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/it/airp-plan-build.md) |
| **AIRP Renderer** | Con l’estensione VS Code, presentare il documento come HTML con impaginazione professionale e aspetto curato. Quando serve condividerlo, esportare HTML (leggibile offline) o Markdown. | — |

## Avvio rapido

### 1. Installa l’estensione VS Code / Cursor

Su VS Code, installa **AIRP Renderer** dal [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode); su Cursor, da [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). L’ID dell’estensione è `airp.airp-renderer-vscode` in entrambi i casi. Puoi anche cercare questo ID nel pannello Estensioni dell’editor.

Apri qualsiasi `*.airp.json` per leggerlo, oppure esporta HTML / Markdown.

### 2. Installa lo Skill

Se apri solo file sorgente già scritti da altri, basta l’estensione. Quando vuoi che l’IA scriva un report nuovo per te, installa lo Skill:

```bash
npx skills add maosong-ai/airp
```

In chat digita `/airp <argomento>`. Lo Skill genera un documento AIRP (cartella predefinita: `.docs/airp/`; i file nuovi si chiamano `YYYYMMDD-<slug>.airp.json`). Poi aprilo con l’estensione per leggere. Per scegliere la lingua del documento o un’altra cartella di output, dillo nella stessa richiesta.

---

## Registro delle modifiche

[Registro delle modifiche](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## Licenza

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
