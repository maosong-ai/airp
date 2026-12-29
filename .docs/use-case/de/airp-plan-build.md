# `/airp-plan` und `/airp-build` Anwendungsfälle

Eine Softwareänderung als Plan schreiben und dann Phase für Phase umsetzen. Dialog und Pfade unten sind Beispiele.

## Eine Änderung soll zum Plan werden

Die Kommandozeile gibt bisher nur Text für Menschen aus, den Skripte schlecht lesen können. Du willst einen Schalter `--json`:

```text
/airp-plan Füge der Kommandozeile einen Schalter --json hinzu, damit Skripte das Ergebnis direkt lesen können. Schreib einen Plan aus der eben geführten Diskussion.
```

Der Skill empfiehlt einen **Entwurf** oder **bereit zur Umsetzung** und sagt warum. Gespeichert wird erst, wenn du wählst.

| Du wählst | Wann es passt | Was im Dokument steht |
| --- | --- | --- |
| Entwurf | Ihr wollt noch weiter sprechen | Hintergrund, Plan, Änderungsumfang, Grenzen und Offenes |
| Bereit zur Umsetzung | Du hast entschieden anzufangen | Das Obige, plus Umsetzungsphasen und Tests je Phase |

Du kannst so antworten:

```text
Mach zuerst einen Entwurf. Ich entscheide, nachdem ich ihn gelesen habe.
```

Es entsteht `.docs/airp/20261229-cli-json-flag.airp.json`. Mit AIRP Renderer öffnen und den Plan prüfen.

Wenn schon Unterlagen da sind:

```text
/airp-plan Schreib einen Plan aus docs/cli-json-notes.md. Dokument auf Deutsch.
```

## Nach dem Lesen des Entwurfs einen Schluss ändern oder anfangen

Einen Schluss ändern:

```text
/airp-plan Aktualisiere .docs/airp/20261229-cli-json-flag.airp.json. Fehler sollen auch als JSON zurückkommen.
```

Entscheiden, diesem Dokument zu folgen:

```text
/airp-plan Setze .docs/airp/20261229-cli-json-flag.airp.json auf bereit zur Umsetzung.
```

## Der Plan ist bereit zur Umsetzung; die Auslieferung beginnt

```text
/airp-build .docs/airp/20261229-cli-json-flag.airp.json
```

Immer nur eine Phase. Zu Beginn fragt es, wie viele Review-Runden diese Phase laufen soll: 1 Runde (empfohlen), höchstens 2 Runden, oder bis das Review nichts mehr findet.

Diese Phase schreibt Tests, ändert Code und macht das Review. Danach kommt ein git-Commit-Plan; bestätigt wird erst nach deiner Zustimmung. Bleibt eine weitere Phase, hält es an. Sag „weiter“, um fortzufahren.

Wenn alle Phasen fertig sind, wird der Planstatus umgesetzt.

## Der Plan ist noch ein Entwurf, und du willst umsetzen

`/airp-build` hält an. Setze den Plan zuerst auf bereit zur Umsetzung.
