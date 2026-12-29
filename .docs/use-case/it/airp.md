# Casi d’uso di `/airp`

Trasformare discussione, materiali o requisiti in un documento AIRP. Il dialogo e i percorsi sotto sono illustrativi.

## La riunione è appena finita e vuoi le conclusioni in un report

Si è appena parlato del rifacimento della pagina di accesso. Le conclusioni sono ancora sparse nella chat:

```text
/airp Scrivi la discussione sul rifacimento della pagina di accesso come report. Documento in italiano.
```

Viene creato `.docs/airp/20261229-login-redesign.airp.json`. Aprilo con AIRP Renderer. Per condividerlo, esporta HTML o Markdown.

## Hai già degli appunti

```text
/airp Scrivi un report a partire da docs/login-redesign-notes.md.
```

## Esiste già un documento e va aggiornato con una nuova conclusione

```text
/airp Aggiorna .docs/airp/20261229-login-redesign.airp.json e registra «prima l’accesso con il telefono» come conclusione già presa.
```

Percorso e nome file restano gli stessi.
