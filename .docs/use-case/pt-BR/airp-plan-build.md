# Casos de uso do `/airp-plan` e do `/airp-build`

Escrever uma mudança de software como plano e depois executá-la uma fase de cada vez. O diálogo e os caminhos abaixo são ilustrativos.

## Você quer transformar uma mudança em plano

A linha de comando hoje só imprime texto para pessoas, e um script tem dificuldade para ler. Você quer uma opção `--json`:

```text
/airp-plan Adicione uma opção --json à linha de comando para os scripts lerem o resultado direto. Escreva um plano a partir da discussão de agora.
```

O Skill recomenda um **rascunho** ou **pronto para implementar**, e diz o motivo. Nada é gravado até você escolher.

| Você escolhe | Quando serve | O que o documento inclui |
| --- | --- | --- |
| Rascunho | Ainda quer continuar a conversa | Contexto, plano, alcance das mudanças, limites e pendências |
| Pronto para implementar | Você já decidiu começar | O acima, mais as fases de implementação e os testes de cada fase |

Você pode responder assim:

```text
Faça primeiro um rascunho. Eu decido depois de ler.
```

Isso cria `.docs/airp/20261229-cli-json-flag.airp.json`. Abra com o AIRP Renderer e confira o plano.

Se você já tem materiais:

```text
/airp-plan Escreva um plano a partir de docs/cli-json-notes.md. Documento em português.
```

## Depois de ler o rascunho, você quer mudar uma conclusão ou começar

Mudar uma conclusão:

```text
/airp-plan Atualize .docs/airp/20261229-cli-json-flag.airp.json. Os erros também devem voltar em JSON.
```

Decidir seguir este documento:

```text
/airp-plan Marque .docs/airp/20261229-cli-json-flag.airp.json como pronto para implementar.
```

## O plano está pronto para implementar; a entrega começa

```text
/airp-build .docs/airp/20261229-cli-json-flag.airp.json
```

Uma fase de cada vez. No início, pergunta quantas rodadas de revisão esta fase deve fazer: 1 rodada (recomendado), no máximo 2 rodadas, ou até a revisão não apontar mais nada.

Esta fase escreve testes, altera código e faz a revisão. Ao terminar, propõe um plano de commits git e espera a sua confirmação. Se ainda houver outra fase, para; diga “continuar” para seguir.

Quando todas as fases terminam, o status do plano passa a implementado.

## O plano ainda é rascunho e você tenta implementar

O `/airp-build` para. Primeiro marque o plano como pronto para implementar.
