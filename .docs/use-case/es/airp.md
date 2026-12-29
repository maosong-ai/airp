# Casos de uso de `/airp`

Convertir una discusión, materiales o requisitos en un documento AIRP. El diálogo y las rutas de abajo son ilustrativos.

## La reunión acaba de terminar y quieres las conclusiones en un informe

Se acaba de hablar del rediseño de la página de inicio de sesión. Las conclusiones siguen dispersas en el chat:

```text
/airp Redacta la discusión del rediseño de la página de inicio de sesión como un informe. Documento en español.
```

Se crea `.docs/airp/20261229-login-redesign.airp.json`. Ábrelo con AIRP Renderer. Para compartirlo, exporta HTML o Markdown.

## Ya tienes notas

```text
/airp Redacta un informe a partir de docs/login-redesign-notes.md.
```

## Ya hay un documento y hay que recoger una conclusión nueva

```text
/airp Actualiza .docs/airp/20261229-login-redesign.airp.json y deja «primero el inicio de sesión con teléfono» como conclusión ya tomada.
```

La ruta y el nombre de archivo se mantienen.
