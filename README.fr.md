# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Des rapports écrits par l’IA moins gourmands en Token, et plus agréables à lire**

Le Markdown généré par l’IA est souvent plat et éparpillé, et se lit mal. Le HTML a une belle mise en page, mais il est long et coûteux en Token. La démarche d’AIRP : un Skill génère un document JSON au format standard AIRP. Pour lire, **AIRP Renderer** le présente en HTML à la composition professionnelle et à l’aspect soigné. Pour partager, on peut exporter un HTML (lisible hors ligne) ou du Markdown.

## Fonctionnalités

| Entrée | Capacité | Cas d’usage |
| --- | --- | --- |
| **Skill `/airp`** | Pour tout scénario et tout métier, transformer discussion, documents ou exigences en un rapport AIRP ou un document de plan à la structure claire. | [Exemple](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/fr/airp.md) |
| **Skill `/airp-remember`** | Pour tout scénario et tout métier, noter rapidement une inspiration, une idée ou un projet soudain apparu en cours de chat IA, sous forme de mémo. | [Exemple](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/fr/airp-remember.md) |
| **Skill `/airp-plan`** | Pour le développement logiciel, rassembler la discussion ou les documents indiqués en un plan destiné aux personnes : poser le contexte et l’état actuel, écrire clairement le plan et le périmètre des changements, analyser limites, risques et points ouverts. Peut concevoir les phases d’implémentation et le plan de tests ; les tests suivent TDD par défaut. | [Exemple](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/fr/airp-plan-build.md) |
| **Skill `/airp-build`** | Suivre le plan d’implémentation écrit par `/airp-plan`, et livrer par phases : écrire les tests, réaliser l’implémentation, faire la revue de code, et concevoir le plan de commits git. | [Exemple](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/fr/airp-plan-build.md) |
| **AIRP Renderer** | Via l’extension VS Code, présenter le document en HTML à la composition professionnelle et à l’aspect soigné. Pour partager, exporter un HTML (lisible hors ligne) ou du Markdown. | — |

## Démarrage rapide

### 1. Installer l’extension VS Code / Cursor

Sur VS Code, installez **AIRP Renderer** depuis le [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode) ; sur Cursor, depuis [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). L’ID d’extension est `airp.airp-renderer-vscode` dans les deux cas. Vous pouvez aussi chercher cet ID dans le panneau Extensions de l’éditeur.

Ouvrez n’importe quel `*.airp.json` pour le lire, ou exportez en HTML / Markdown.

### 2. Installer le Skill

Pour seulement ouvrir des fichiers sources déjà écrits par d’autres, l’extension suffit. Quand vous voulez que l’IA rédige un nouveau rapport pour vous, installez le Skill :

```bash
npx skills add maosong-ai/airp
```

Dans le chat, tapez `/airp <sujet>`. Le Skill génère un document AIRP (dossier par défaut : `.docs/airp/` ; les nouveaux fichiers s’appellent `YYYYMMDD-<slug>.airp.json`). Ouvrez-le avec l’extension pour lire. Pour choisir la langue du document ou un autre dossier de sortie, indiquez-le dans la même demande.

---

## Journal des modifications

[Journal des modifications](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## Licence

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
