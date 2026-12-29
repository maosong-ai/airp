# Cas d’usage de `/airp-plan` et `/airp-build`

Écrire un changement logiciel sous forme de plan, puis le réaliser une phase après l’autre. Le dialogue et les chemins ci-dessous sont des exemples.

## Vous voulez transformer un changement en plan

La ligne de commande n’affiche pour l’instant que du texte pour les personnes, difficile à lire pour un script. Vous voulez un interrupteur `--json` :

```text
/airp-plan Ajoute un interrupteur --json à la ligne de commande pour que les scripts lisent directement le résultat. Rédige un plan à partir de la discussion de tout à l’heure.
```

Le Skill recommande un **brouillon** ou **prêt à implémenter**, et dit pourquoi. Rien n’est enregistré tant que vous n’avez pas choisi.

| Vous choisissez | Quand cela convient | Ce que contient le document |
| --- | --- | --- |
| Brouillon | Vous voulez encore en discuter | Contexte, plan, périmètre des changements, limites et points ouverts |
| Prêt à implémenter | Vous avez décidé de commencer | Ce qui précède, plus les phases d’implémentation et les tests de chaque phase |

Vous pouvez répondre ainsi :

```text
Fais d’abord un brouillon. Je déciderai après l’avoir lu.
```

Cela crée `.docs/airp/20261229-cli-json-flag.airp.json`. Ouvrez-le avec AIRP Renderer et vérifiez le plan.

Si vous avez déjà des notes :

```text
/airp-plan Rédige un plan à partir de docs/cli-json-notes.md. Document en français.
```

## Après lecture du brouillon, vous voulez changer une conclusion ou commencer

Changer une conclusion :

```text
/airp-plan Mets à jour .docs/airp/20261229-cli-json-flag.airp.json. Les erreurs doivent aussi être renvoyées en JSON.
```

Décider de suivre ce document :

```text
/airp-plan Passe .docs/airp/20261229-cli-json-flag.airp.json en prêt à implémenter.
```

## Le plan est prêt à implémenter ; la livraison commence

```text
/airp-build .docs/airp/20261229-cli-json-flag.airp.json
```

Une phase à la fois. Au démarrage, il demande combien de tours de revue cette phase doit faire : 1 tour (recommandé), 2 tours au plus, ou jusqu’à ce que la revue ne relève plus rien.

Cette phase écrit les tests, modifie le code et fait la revue. À la fin, elle propose un plan de commits git et attend votre confirmation. S’il reste une phase, elle s’arrête ; dites « continuer » pour poursuivre.

Quand toutes les phases sont faites, le statut du plan devient implémenté.

## Le plan est encore un brouillon, et vous lancez l’implémentation

`/airp-build` s’arrête. Passez d’abord le plan en prêt à implémenter.
