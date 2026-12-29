# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Отчёты от ИИ — с меньшим расходом Token и удобнее читать**

Markdown от ИИ часто плоский и разрозненный, читать его тяжело. HTML выглядит хорошо, но длинный и жрёт Token. Подход AIRP: Skill пишет JSON-документ в стандартном формате AIRP. Когда нужно читать, **AIRP Renderer** показывает его как профессионально свёрстанный, аккуратный HTML. Когда нужно поделиться, можно экспортировать HTML (читается офлайн) или Markdown.

## Возможности

| Вход | Что умеет | Примеры |
| --- | --- | --- |
| **Skill `/airp`** | Для любой ситуации и любой предметной области: превратить обсуждение, материалы или требования в ясно структурированный отчёт AIRP или документ-план. | [Пример](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ru/airp.md) |
| **Skill `/airp-remember`** | Для любой ситуации и любой предметной области: быстро записать внезапно возникшее в середине ИИ-чата озарение, мысль или план на будущее в заметку. | [Пример](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ru/airp-remember.md) |
| **Skill `/airp-plan`** | Для разработки ПО: собрать обсуждение или указанные материалы в план для людей. Изложить фон и текущее состояние, ясно написать план и объём изменений, разобрать ограничения, риски и открытые вопросы. Может спроектировать этапы внедрения и план тестов; тесты по умолчанию идут по TDD. | [Пример](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ru/airp-plan-build.md) |
| **Skill `/airp-build`** | Идти по плану внедрения, написанному `/airp-plan`, и сдавать работу по этапам: писать тесты, внедрять, проводить ревью кода и проектировать план git-коммитов. | [Пример](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ru/airp-plan-build.md) |
| **AIRP Renderer** | Через расширение VS Code показывать документ как профессионально свёрстанный, аккуратный HTML. Когда нужно поделиться, экспортировать HTML (читается офлайн) или Markdown. | — |

## Быстрый старт

### 1. Поставить расширение VS Code / Cursor

В VS Code поставьте **AIRP Renderer** из [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode); в Cursor — из [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). ID расширения в обоих случаях `airp.airp-renderer-vscode`. Можно также найти этот ID в панели расширений редактора.

Откройте любой `*.airp.json` — можно читать и экспортировать HTML / Markdown.

### 2. Поставить Skill

Если нужно только открывать уже написанные другими исходники, расширения достаточно. Skill ставьте, когда ИИ должен написать новый отчёт:

```bash
npx skills add maosong-ai/airp
```

В чате наберите `/airp <тема>`. Skill сгенерирует документ AIRP (папка по умолчанию: `.docs/airp/`; новые файлы называются `YYYYMMDD-<slug>.airp.json`). Дальше откройте его расширением и читайте. Язык документа или другую папку вывода укажите в том же запросе.

---

## Журнал изменений

[Журнал изменений](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## Лицензия

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
