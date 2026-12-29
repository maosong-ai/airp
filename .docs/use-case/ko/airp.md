# `/airp` 사용 사례

논의, 자료, 요구사항을 AIRP 문서로 씁니다. 아래 대화와 경로는 예시입니다.

## 회의가 끝났고, 결론을 리포트로 모으고 싶다

로그인 페이지 개편을 막 논의했다. 결론은 아직 채팅에 흩어져 있다:

```text
/airp 방금 로그인 페이지 개편 논의를 리포트로 써 줘. 문서는 한국어로.
```

`.docs/airp/20261229-login-redesign.airp.json`이 생긴다. AIRP Renderer로 연다. 다른 사람에게 줄 때는 HTML 또는 Markdown으로 내보낸다.

## 메모가 이미 있다

```text
/airp docs/login-redesign-notes.md를 바탕으로 리포트를 써 줘.
```

## 이미 있는 문서를 새 결론으로 고치고 싶다

```text
/airp .docs/airp/20261229-login-redesign.airp.json을 업데이트해 줘. 「먼저 휴대전화 로그인」을 이미 정한 결론으로 바꿔 줘.
```

경로와 파일 이름은 그대로 둔다.
