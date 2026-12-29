# AIRP — AI Report Protocol（AI 리포트 프로토콜）

[🇺🇸 English](https://github.com/maosong-ai/airp/blob/main/README.md) | [🇨🇳 中文](https://github.com/maosong-ai/airp/blob/main/README.cn.md) | [🇯🇵 日本語](https://github.com/maosong-ai/airp/blob/main/README.ja.md) | [🇰🇷 한국어](https://github.com/maosong-ai/airp/blob/main/README.ko.md) | [🇩🇪 Deutsch](https://github.com/maosong-ai/airp/blob/main/README.de.md) | [🇫🇷 Français](https://github.com/maosong-ai/airp/blob/main/README.fr.md) | [🇷🇺 Русский](https://github.com/maosong-ai/airp/blob/main/README.ru.md) | [🇪🇸 Español](https://github.com/maosong-ai/airp/blob/main/README.es.md) | [🇧🇷 Português (Brasil)](https://github.com/maosong-ai/airp/blob/main/README.pt-BR.md) | [🇮🇹 Italiano](https://github.com/maosong-ai/airp/blob/main/README.it.md)

![AIRP screen capture](./screen-capture.png "AIRP screen capture")

**AI가 쓴 리포트를 Token은 더 아끼고, 더 읽기 쉽게**

AI가 생성한 Markdown은 밋밋하고 흩어지기 쉬워 읽기 경험이 나쁩니다. HTML은 보기에는 좋지만 길고 Token도 많이 먹습니다. AIRP의 방식은 이렇습니다. Skill로 AIRP 표준 형식의 JSON 문서를 만들고, 읽을 때는 **AIRP Renderer**로 조판이 전문적이고 보기 좋은 HTML로 보여 줍니다. 공유할 때는 HTML(오프라인으로도 읽을 수 있음) 또는 Markdown으로 내보낼 수 있습니다.

## 기능 소개

| 진입점 | 할 수 있는 일 | 사용 사례 |
| --- | --- | --- |
| **`/airp` Skill** | 어떤 장면과 업무든, 논의·자료·요구사항을 구조가 분명한 AIRP 리포트 또는 계획 문서로 씁니다. | [사례](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ko/airp.md) |
| **`/airp-remember` Skill** | 어떤 장면과 업무든, AI 채팅 중간에 갑자기 떠오른 영감, 생각, 앞으로의 계획을 메모로 빠르게 남깁니다. | [사례](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ko/airp-remember.md) |
| **`/airp-plan` Skill** | 소프트웨어 개발용. 논의나 지정 자료를 사람이 읽는 계획으로 모읍니다. 배경과 현재 상태를 밝히고, 계획과 변경 범위를 분명히 쓰며, 제약·위험·미결을 분석합니다. 구현 단계와 테스트 계획을 설계할 수 있고, 테스트는 기본이 TDD입니다. | [사례](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ko/airp-plan-build.md) |
| **`/airp-build` Skill** | `/airp-plan`이 쓴 구현 계획에 따라 단계적으로 납품을 진행합니다. 테스트를 쓰고, 구현하고, 코드 리뷰를 하며, git 커밋 계획을 설계합니다. | [사례](https://github.com/maosong-ai/airp/blob/main/.docs/use-case/ko/airp-plan-build.md) |
| **AIRP Renderer** | VS Code 확장으로 문서를 조판이 전문적이고 보기 좋은 HTML로 보여 줍니다. 공유할 때는 HTML(오프라인으로도 읽을 수 있음) 또는 Markdown으로 내보낼 수 있습니다. | — |

## 빠른 시작

### 1. VS Code / Cursor 확장 설치

VS Code에서는 [Marketplace](https://marketplace.visualstudio.com/items?itemName=airp.airp-renderer-vscode)에서 **AIRP Renderer**를 설치하세요. Cursor에서는 [Open VSX](https://open-vsx.org/extension/airp/airp-renderer-vscode)에서 설치하세요. 확장 ID는 둘 다 `airp.airp-renderer-vscode`입니다. 에디터의 확장 패널에서 이 ID로 검색해도 됩니다.

아무 `*.airp.json`이나 열면 읽을 수 있고, HTML / Markdown으로 내보낼 수도 있습니다.

### 2. Skill 설치

다른 사람이 이미 써 둔 소스만 읽는다면 확장만으로 충분합니다. AI가 새 리포트를 쓰게 하려면 Skill을 설치하세요:

```bash
npx skills add maosong-ai/airp
```

채팅에 `/airp <주제>`를 입력하면 Skill이 AIRP 문서를 생성합니다(기본 디렉터리: `.docs/airp/`. 새 파일 이름: `YYYYMMDD-<slug>.airp.json`). 확장으로 열어 읽으면 됩니다. 문서 언어나 다른 출력 디렉터리를 지정하려면 같은 요청에서 말하면 됩니다.

---

## 변경 기록

[변경 기록](https://github.com/maosong-ai/airp/blob/main/CHANGELOG.md)

## 라이선스

MIT

[AIRP](https://github.com/maosong-ai/airp) | Copyright (c) 2026 毛松 <maosong-life@outlook.com>
