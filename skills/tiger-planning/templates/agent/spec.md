# v{{N}} spec — {{title}}

- type: {{feature, bugfix, refactor, performance or infra}}, cut from {{branch}}

## Request

The user's words, whole and unchanged, cut into the things they ask for: each result, order, limit, code and exact word of an answer is one. After each, where it is built.

- {{"lists the notes due before that day"}} → {{B3}}
- {{"the earliest first"}} → {{B3}}

## Bug

- seen: {{what happens today}}
- expected: {{what should happen}}
- reproduce: `{{command}}`
- cause: {{one sentence: where the wrong decision is made}}

## Behavior

- B1 — {{the exact rule, with real values}}. Example: {{input}} → {{output}}

## Design

Data first, then the borders: what crosses to a user, another program, the store or another task. Engineers build exactly these, and shape the inside themselves.

- optimizing for: {{the one or two qualities that win}}; not optimizing for: {{what is given up on purpose, and what it costs}}
- size: {{how many items, how often it runs, how fast it must answer}}
- sketch: {{for a new system or a change to how the parts fit: the boxes and arrows from tiger-system-design, in a code block}}
- settings: {{each new setting and what it is for, or "none"}}
- no longer needed: {{what this version makes unnecessary and the task that removes it, or "nothing"}}
- type `{{Product}}`: `{{name: str}}`. Only one that more than one task uses
- stored `{{todos}}`: {{each column and what the user could not do without it: `id` pick one todo, `owner_id` keep it private, `title` read it, `done_at` tick it off. Then the UNIQUE, CHECK and index lines its rules and queries need. Leave the line out when nothing is stored}}
- `{{search_page(products: list[Product], word: str, page_number: int, page_size: int) -> ProductPage}}` in `{{catalog/search.py}}`. Only one that two tasks share

## Cases

The decision tree, drawn. Every leaf is a case, and a row of the tests.

```
{{condition}}?
├─ {{answer}} ............ {{the exact result}}   [{{request, code, docs, user or default}}]
├─ {{answer}}
│  └─ {{next condition}}?
│     ├─ {{answer}} ...... {{the exact result}}   [{{source}}]
│     └─ {{answer}} ...... {{the exact result}}   [{{source}}]
└─ {{answer}} ............ {{the exact result}}   [{{source}}]
```

## Acceptance

- A1 — given {{state}}, when {{action}}, then {{result}}
  - verify: `{{command}}` → {{expected}}

## Out of scope

- {{what this version does not do, with the Left out line of the understand reply}}

## Decisions

- {{the choice}} — {{why}}. Turned down: {{the other option, and why it lost}}. Look again when: {{the number or event}}
