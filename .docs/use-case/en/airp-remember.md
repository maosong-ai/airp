# `/airp-remember` use cases

Mid-chat, an idea comes up that you will want to find later. Name it, save it as a memo, and keep doing what you were doing. The dialogue and paths below are illustrative.

## While debugging, you think of something to do later

You are looking into an export failure, and remember that colleagues without the editor would also need an offline HTML copy:

```text
/airp-remember
Also jot this down: when exporting a report, it would be good to also produce offline HTML for colleagues who do not have the editor.
```

This creates `.docs/airp-remember/20261229-offline-html-export.airp.json`. The assistant tells you the path, then returns to the investigation.

The memo keeps what you were discussing, the idea, and your own words.

## One message holds two different things

```text
/airp-remember
1. Export should also be able to produce offline HTML.
2. Next time, login-page errors should show separately for each field.
```

This saves two memos, each with its own path.

## The message does not say what to remember

```text
/airp-remember
OK, leave it for now.
```

Nothing is saved. Write the idea more specifically, then name the Skill again.
