# Cas d’usage de `/airp`

Transformer une discussion, des documents ou des exigences en document AIRP. Le dialogue et les chemins ci-dessous sont des exemples.

## La réunion vient de finir, vous voulez les conclusions en rapport

La refonte de la page de connexion vient d’être discutée. Les conclusions sont encore éparpillées dans le chat :

```text
/airp Rédige la discussion sur la refonte de la page de connexion sous forme de rapport. Document en français.
```

Cela crée `.docs/airp/20261229-login-redesign.airp.json`. Ouvrez-le avec AIRP Renderer. Pour le partager, exportez en HTML ou en Markdown.

## Vous avez déjà des notes

```text
/airp Rédige un rapport à partir de docs/login-redesign-notes.md.
```

## Un document existe déjà et doit reprendre une nouvelle conclusion

```text
/airp Mets à jour .docs/airp/20261229-login-redesign.airp.json et inscris « d’abord la connexion par téléphone » comme conclusion arrêtée.
```

Le chemin et le nom de fichier restent les mêmes.
