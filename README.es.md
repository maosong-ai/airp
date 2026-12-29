# AIRP — AI Report Protocol

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**Que los informes escritos por la IA gasten menos Token y se lean mejor**

El Markdown que genera la IA suele ser plano y disperso, y se lee mal. El HTML se ve bien, pero es largo y gasta Token. El enfoque de AIRP: un Skill genera un documento JSON en el formato estándar de AIRP. Cuando hay que leerlo, **AIRP Renderer** lo presenta como HTML de maquetación profesional y aspecto cuidado. Cuando hay que compartirlo, se puede exportar HTML (legible sin conexión) o Markdown.

## Funciones

| Entrada | Capacidad | Casos de uso |
| --- | --- | --- |
| **Skill `/airp`** | Para cualquier escenario y negocio: convertir discusión, materiales o requisitos en un informe AIRP o un documento de plan con estructura clara. | [Ejemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/es/airp.md) |
| **Skill `/airp-remember`** | Para cualquier escenario y negocio: anotar al vuelo una inspiración, idea o plan futuro que surge a mitad del chat de IA, como una nota. | [Ejemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/es/airp-remember.md) |
| **Skill `/airp-plan`** | Para el desarrollo de software: recoger la discusión o los materiales indicados en un plan para personas. Exponer el contexto y el estado actual, escribir con claridad el plan y el alcance de los cambios, y analizar límites, riesgos y pendientes. Puede diseñar fases de implementación y un plan de pruebas; las pruebas van por TDD por defecto. | [Ejemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/es/airp-plan-build.md) |
| **Skill `/airp-build`** | Seguir el plan de implementación escrito por `/airp-plan` y entregar por fases: escribir pruebas, llevar a cabo la implementación, hacer la revisión de código y diseñar un plan de commits de git. | [Ejemplo](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/es/airp-plan-build.md) |
| **AIRP Renderer** | Con la extensión de VS Code, presentar el documento como HTML de maquetación profesional y aspecto cuidado. Cuando hay que compartirlo, exportar HTML (legible sin conexión) o Markdown. | — |

## Inicio rápido

### 1. Instalar la extensión de VS Code / Cursor

En VS Code, instala **AIRP Renderer** desde el [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode); en Cursor, desde [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode). El ID de la extensión es `airp.airp-renderer-vscode` en ambos casos. También puedes buscar este ID en el panel de extensiones del editor.

Abre cualquier `*.airp.json` para leerlo, o exporta HTML / Markdown.

### 2. Instalar el Skill

Si solo vas a abrir fuentes que ya escribió otra persona, con la extensión basta. Cuando quieras que la IA te escriba un informe nuevo, instala el Skill:

```bash
npx skills add maosong-ai/airp
```

En el chat escribe `/airp <tema>`. El Skill genera un documento AIRP (carpeta por defecto: `.docs/airp/`; los archivos nuevos se llaman `YYYYMMDD-<slug>.airp.json`). Ábrelo con la extensión para leer. Si quieres un idioma de documento u otra carpeta de salida, dilo en la misma petición.

---

## Registro de cambios

[Registro de cambios](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## Licencia

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
