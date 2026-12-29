# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Fazer relatórios escritos pela IA gastarem menos Token e ficarem mais fáceis de ler**

O Markdown gerado pela IA costuma ser raso e espalhado, e a leitura fica ruim. O HTML tem boa diagramação, mas é longo e gasta Token. O jeito do AIRP: um Skill gera um documento JSON no formato padrão AIRP. Quando for ler, o **AIRP Renderer** apresenta em HTML com diagramação profissional e visual caprichado. Quando for compartilhar, dá para exportar HTML (dá para ler offline) ou Markdown.

## Recursos

| Entrada | Capacidade | Casos de uso |
| --- | --- | --- |
| **Skill `/airp`** | Para qualquer cenário e negócio: transformar discussão, materiais ou requisitos em um relatório AIRP ou um documento de plano com estrutura clara. | [Exemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/pt-BR/airp.md) |
| **Skill `/airp-remember`** | Para qualquer cenário e negócio: anotar na hora uma inspiração, ideia ou plano futuro que surge no meio do chat de IA, como um memorando. | [Exemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/pt-BR/airp-remember.md) |
| **Skill `/airp-plan`** | Para desenvolvimento de software: reunir a discussão ou os materiais indicados em um plano para pessoas. Expor o contexto e o estado atual, escrever com clareza o plano e o alcance das mudanças, e analisar limites, riscos e pendências. Consegue desenhar fases de implementação e um plano de testes; os testes seguem TDD por padrão. | [Exemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/pt-BR/airp-plan-build.md) |
| **Skill `/airp-build`** | Seguir o plano de implementação escrito pelo `/airp-plan` e entregar em fases: escrever testes, executar a implementação, fazer a revisão de código e desenhar um plano de commits git. | [Exemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/pt-BR/airp-plan-build.md) |
| **AIRP Renderer** | Pela extensão do VS Code, apresentar o documento em HTML com diagramação profissional e visual caprichado. Quando for compartilhar, exportar HTML (dá para ler offline) ou Markdown. | — |

## Começo rápido

### 1. Instalar a extensão do VS Code / Cursor

No VS Code, instale **AIRP Renderer** no [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode); no Cursor, no [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). O ID da extensão é `airp.airp-renderer-vscode` nos dois casos. Também dá para buscar esse ID no painel de extensões do editor.

Abra qualquer `*.airp.json` para ler, ou exporte HTML / Markdown.

### 2. Instalar o Skill

Se for só abrir arquivos-fonte que outra pessoa já escreveu, a extensão basta. Quando quiser que a IA escreva um relatório novo, instale o Skill:

```bash
npx skills add maosong-ai/airp
```

No chat, digite `/airp <tema>`. O Skill gera um documento AIRP (pasta padrão: `.docs/airp/`; arquivos novos se chamam `YYYYMMDD-<slug>.airp.json`). Depois abra com a extensão para ler. Para escolher o idioma do documento ou outra pasta de saída, diga isso no mesmo pedido.

---

## Registro de alterações

[Registro de alterações](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## Licença

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
