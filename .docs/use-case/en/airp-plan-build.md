# `/airp-plan` and `/airp-build` use cases

Write a software change as a plan, then carry it out one stage at a time. The dialogue and paths below are illustrative.

## You want to turn a change into a plan

The CLI currently prints text for people, which scripts cannot read easily. You want a `--json` switch:

```text
/airp-plan Add a --json switch to the CLI so scripts can read the result. Write a plan from the discussion just now.
```

The Skill recommends a **draft** or **ready to implement**, and says why. Nothing is saved until you choose.

| You choose | When it fits | What the document includes |
| --- | --- | --- |
| Draft | You still want to discuss | Background, plan, change surface, limits and open questions |
| Ready to implement | You have decided to start | The above, plus implementation stages and tests for each stage |

You can reply like this:

```text
Make it a draft first. I’ll decide after I read it.
```

This creates `.docs/airp/20261229-cli-json-flag.airp.json`. Open it with AIRP Renderer and check the plan.

If you already have notes:

```text
/airp-plan Write a plan from docs/cli-json-notes.md. Use English.
```

## After reading the draft, you want to change a conclusion or start work

Change a conclusion:

```text
/airp-plan Update .docs/airp/20261229-cli-json-flag.airp.json. Errors should also be returned as JSON.
```

Decide to follow this document:

```text
/airp-plan Mark .docs/airp/20261229-cli-json-flag.airp.json as ready to implement.
```

## The plan is ready to implement; start delivery

```text
/airp-build .docs/airp/20261229-cli-json-flag.airp.json
```

One stage at a time. At the start it asks how many review rounds this stage should run: 1 round (recommended), at most 2 rounds, or until review raises nothing more.

This stage writes tests, changes code, and runs review. When it finishes, it proposes a git commit plan and waits for you to confirm. If another stage remains, it stops; say “continue” to go on.

When every stage is done, the plan status becomes implemented.

## The plan is still a draft, and you try to build

`/airp-build` stops. Mark the plan as ready to implement first.
