# Casos de uso do `/airp-remember`

No meio do chat surge uma ideia que você vai querer achar depois. Nomeie, grave como memorando e continue o que estava fazendo. O diálogo e os caminhos abaixo são ilustrativos.

## No meio da investigação, você lembra de algo para depois

Você está olhando uma falha de exportação e lembra que colegas sem o editor também precisariam de um HTML offline:

```text
/airp-remember
Anote também isto: ao exportar um relatório, seria bom gerar também um HTML que dê para abrir offline, para colegas que não têm o editor.
```

Isso cria `.docs/airp-remember/20261229-offline-html-export.airp.json`. O assistente informa o caminho e volta à investigação.

O memorando guarda o que se falava, a ideia e as suas próprias palavras.

## Uma mensagem traz duas coisas diferentes

```text
/airp-remember
1. A exportação também deveria conseguir gerar HTML offline.
2. Da próxima vez, os erros da página de login deveriam aparecer campo a campo.
```

São gravados dois memorandos, cada um com o seu caminho.

## A mensagem não deixa claro o que lembrar

```text
/airp-remember
Beleza, por agora fica assim.
```

Nada é gravado. Escreva a ideia com mais detalhe e nomeie o Skill de novo.
