# Casos de uso de `/airp-plan` y `/airp-build`

Escribir un cambio de software como plan y luego llevarlo a cabo fase a fase. El diálogo y las rutas de abajo son ilustrativos.

## Quieres convertir un cambio en un plan

La línea de comandos ahora solo imprime texto para personas, y a un script le cuesta leerlo. Quieres un interruptor `--json`:

```text
/airp-plan Añade un interruptor --json a la línea de comandos para que los scripts lean el resultado directamente. Redacta un plan a partir de la discusión de ahora.
```

El Skill recomienda un **borrador** o **listo para implementar**, y dice por qué. No se guarda nada hasta que eliges.

| Eliges | Cuándo encaja | Qué incluye el documento |
| --- | --- | --- |
| Borrador | Todavía quieres seguir hablando | Contexto, plan, alcance de los cambios, límites y pendientes |
| Listo para implementar | Ya decidiste empezar | Lo anterior, más las fases de implementación y las pruebas de cada fase |

Puedes responder así:

```text
Hazlo primero como borrador. Decidiré después de leerlo.
```

Se crea `.docs/airp/20261229-cli-json-flag.airp.json`. Ábrelo con AIRP Renderer y revisa el plan.

Si ya tienes materiales:

```text
/airp-plan Redacta un plan a partir de docs/cli-json-notes.md. Documento en español.
```

## Tras leer el borrador, quieres cambiar una conclusión o empezar

Cambiar una conclusión:

```text
/airp-plan Actualiza .docs/airp/20261229-cli-json-flag.airp.json. Los errores también deben devolverse en JSON.
```

Decidir seguir este documento:

```text
/airp-plan Marca .docs/airp/20261229-cli-json-flag.airp.json como listo para implementar.
```

## El plan está listo para implementar; empieza la entrega

```text
/airp-build .docs/airp/20261229-cli-json-flag.airp.json
```

Una fase cada vez. Al empezar pregunta cuántas rondas de revisión debe hacer esta fase: 1 ronda (recomendado), como máximo 2 rondas, o hasta que la revisión ya no señale nada.

Esta fase escribe pruebas, cambia código y hace la revisión. Al terminar propone un plan de commits de git y espera tu confirmación. Si queda otra fase, se detiene; di «continúa» para seguir.

Cuando todas las fases terminan, el estado del plan pasa a implementado.

## El plan sigue siendo un borrador y lanzas la implementación

`/airp-build` se detiene. Primero marca el plan como listo para implementar.
