# Casi d’uso di `/airp-plan` e `/airp-build`

Scrivere una modifica software come piano e poi realizzarla una fase alla volta. Il dialogo e i percorsi sotto sono illustrativi.

## Vuoi trasformare una modifica in un piano

La riga di comando ora stampa solo testo per le persone, e uno script fatica a leggerlo. Vuoi un’opzione `--json`:

```text
/airp-plan Aggiungi un’opzione --json alla riga di comando così gli script leggono direttamente il risultato. Scrivi un piano a partire dalla discussione di poco fa.
```

Lo Skill consiglia una **bozza** o **pronto per l’attuazione**, e spiega perché. Non salva nulla finché non scegli.

| Scegli | Quando va bene | Cosa contiene il documento |
| --- | --- | --- |
| Bozza | Vuoi ancora discuterne | Contesto, piano, perimetro delle modifiche, limiti e punti aperti |
| Pronto per l’attuazione | Hai già deciso di iniziare | Quanto sopra, più le fasi di attuazione e i test di ogni fase |

Puoi rispondere così:

```text
Fai prima una bozza. Decido dopo averla letta.
```

Viene creato `.docs/airp/20261229-cli-json-flag.airp.json`. Aprilo con AIRP Renderer e controlla il piano.

Se hai già dei materiali:

```text
/airp-plan Scrivi un piano a partire da docs/cli-json-notes.md. Documento in italiano.
```

## Dopo aver letto la bozza, vuoi cambiare una conclusione o iniziare

Cambiare una conclusione:

```text
/airp-plan Aggiorna .docs/airp/20261229-cli-json-flag.airp.json. Anche gli errori devono tornare in JSON.
```

Decidere di seguire questo documento:

```text
/airp-plan Imposta .docs/airp/20261229-cli-json-flag.airp.json come pronto per l’attuazione.
```

## Il piano è pronto per l’attuazione; inizia la consegna

```text
/airp-build .docs/airp/20261229-cli-json-flag.airp.json
```

Una fase alla volta. All’avvio chiede quante tornate di revisione deve fare questa fase: 1 tornata (consigliata), al massimo 2 tornate, oppure finché la revisione non segnala più nulla.

Questa fase scrive i test, modifica il codice e fa la revisione. Alla fine propone un piano di commit git e aspetta la tua conferma. Se resta un’altra fase, si ferma; di’ «continua» per andare avanti.

Quando tutte le fasi sono finite, lo stato del piano diventa attuato.

## Il piano è ancora una bozza e provi ad attuare

`/airp-build` si ferma. Prima imposta il piano come pronto per l’attuazione.
