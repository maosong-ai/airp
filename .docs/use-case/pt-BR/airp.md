# Casos de uso do `/airp`

Transformar discussão, materiais ou requisitos em um documento AIRP. O diálogo e os caminhos abaixo são ilustrativos.

## A reunião acabou e você quer as conclusões em um relatório

O redesenho da página de login acabou de ser discutido. As conclusões ainda estão espalhadas no chat:

```text
/airp Escreva a discussão do redesenho da página de login como um relatório. Documento em português.
```

Isso cria `.docs/airp/20261229-login-redesign.airp.json`. Abra com o AIRP Renderer. Para compartilhar, exporte HTML ou Markdown.

## Você já tem anotações

```text
/airp Escreva um relatório a partir de docs/login-redesign-notes.md.
```

## Já existe um documento e é preciso registrar uma conclusão nova

```text
/airp Atualize .docs/airp/20261229-login-redesign.airp.json e registre “primeiro o login por telefone” como conclusão já definida.
```

O caminho e o nome do arquivo permanecem os mesmos.
