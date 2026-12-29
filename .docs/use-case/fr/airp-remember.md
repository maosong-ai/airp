# Cas d’usage de `/airp-remember`

En cours de chat, une idée apparaît que vous voudrez retrouver plus tard. Nommez-la, enregistrez-la en mémo, puis reprenez ce que vous faisiez. Le dialogue et les chemins ci-dessous sont des exemples.

## Pendant un diagnostic, une chose à faire plus tard vous revient

Vous cherchez un échec d’export, et vous vous souvenez que des collègues sans l’éditeur auraient aussi besoin d’un HTML hors ligne :

```text
/airp-remember
Note aussi ceci : à l’export d’un rapport, il serait bien de produire aussi un HTML lisible hors ligne pour les collègues qui n’ont pas l’éditeur.
```

Cela crée `.docs/airp-remember/20261229-offline-html-export.airp.json`. L’assistant indique le chemin, puis revient au diagnostic.

Le mémo garde ce dont vous parliez, l’idée, et vos propres mots.

## Un message contient deux choses différentes

```text
/airp-remember
1. L’export devrait aussi pouvoir produire du HTML hors ligne.
2. La prochaine fois, les erreurs de la page de connexion devraient s’afficher champ par champ.
```

Deux mémos sont enregistrés, chacun avec son chemin.

## Le message ne dit pas quoi retenir

```text
/airp-remember
Bon, on en reste là pour l’instant.
```

Rien n’est enregistré. Écrivez l’idée plus précisément, puis nommez à nouveau le Skill.
