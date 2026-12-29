# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Berichte von der KI mit weniger Token und besser lesbar**

Von der KI erzeugtes Markdown ist oft flach und zerstreut und liest sich schlecht. HTML sieht gut aus, ist aber lang und tokenhungrig. Der Weg von AIRP: Ein Skill schreibt ein JSON-Dokument im AIRP-Standardformat. Zum Lesen zeigt der **AIRP Renderer** es als professionell gesetztes, fein wirkendes HTML. Zum Teilen kannst du HTML (offline lesbar) oder Markdown exportieren.

## Funktionen

| Einstieg | Fähigkeit | Anwendungsfälle |
| --- | --- | --- |
| **`/airp` Skill** | Für jedes Szenario und jede Fachrichtung: Diskussion, Unterlagen oder Anforderungen in einen klar strukturierten AIRP-Bericht oder ein Plandokument schreiben. | [Beispiel](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/de/airp.md) |
| **`/airp-remember` Skill** | Für jedes Szenario und jede Fachrichtung: einen plötzlichen Einfall, eine Idee oder einen künftigen Plan mitten im KI-Chat als Notiz festhalten. | [Beispiel](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/de/airp-remember.md) |
| **`/airp-plan` Skill** | Für die Softwareentwicklung: Diskussion oder angegebene Unterlagen zu einem Plan für Menschen verdichten. Hintergrund und Ist-Stand darlegen, Plan und Änderungsumfang klar schreiben, Grenzen, Risiken und Offenes analysieren. Kann Umsetzungsphasen und einen Testplan entwerfen; Tests standardmäßig nach TDD. | [Beispiel](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/de/airp-plan-build.md) |
| **`/airp-build` Skill** | Dem vom `/airp-plan` geschriebenen Umsetzungsplan folgen und phasenweise ausliefern: Tests schreiben, umsetzen, Code-Review durchführen und einen git-Commit-Plan entwerfen. | [Beispiel](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/de/airp-plan-build.md) |
| **AIRP Renderer** | Über die VS-Code-Erweiterung das Dokument als professionell gesetztes, fein wirkendes HTML zeigen. Zum Teilen HTML (offline lesbar) oder Markdown exportieren. | — |

## Schnellstart

### 1. VS-Code- / Cursor-Erweiterung installieren

In VS Code **AIRP Renderer** aus dem [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode) installieren; in Cursor aus [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). Die Erweiterungs-ID ist in beiden Fällen `airp.airp-renderer-vscode`. Du kannst auch im Erweiterungsbereich des Editors nach dieser ID suchen.

Beliebige `*.airp.json` öffnen zum Lesen, oder HTML / Markdown exportieren.

### 2. Skill installieren

Nur Quelldateien öffnen, die jemand anderes schon geschrieben hat? Die Erweiterung reicht. Wenn die KI dir einen neuen Bericht schreiben soll, den Skill installieren:

```bash
npx skills add maosong-ai/airp
```

Im Chat `/airp <Thema>` eingeben. Der Skill erzeugt ein AIRP-Dokument (Standardordner: `.docs/airp/`; neue Dateien heißen `YYYYMMDD-<slug>.airp.json`). Danach mit der Erweiterung öffnen und lesen. Dokumentsprache oder einen anderen Ausgabeordner einfach in derselben Anfrage nennen.

---

## Änderungsprotokoll

[Änderungsprotokoll](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## Lizenz

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
