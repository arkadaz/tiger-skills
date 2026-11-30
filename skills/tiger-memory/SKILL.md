---
name: tiger-memory
description: The project's memory layer - what survives from one version to the next, where it lives, who may write it and what outranks it. Its long-term part is a graph of small notes in docs/agent/memory/, one fact per note, kept in a folder for each kind of thing the memory keeps - decisions, conventions, traps, facts, and superseded decisions - each note with its source and what it is about, linked to the notes it explains. docs/agent/memory.md is only the router - it lists every note by kind with what it is about, and every agent reads it first. Covers the layers from the job to history, how an agent finds the notes for what it touches, how a lesson is admitted at close and never by the agent that proposed it, how a changed decision supersedes the old one, when a note is forgotten, the check that keeps the graph whole, and turning an old memory.md of facts into notes. Use when planning or closing a version, when writing or reading project memory, and when an agent reports something it learned.
---

# Memory

Memory is what survives from one version to the next, so a later decision can use it. Most of it the project already keeps: the code, the tests, the docs and git. The memory graph holds only what those cannot show: why a choice was made, what the user decided, what goes wrong here, and how this project does things that no check enforces.

A note advises. It never enforces. A convention that must never be broken becomes a check instead, such as a test, a linter rule or the architecture check, because a note can be missed and a check cannot.

## The layers

From the top, each layer outranks the ones below it. A lower one that disagrees with a higher one is wrong, and is fixed or deleted.

| Layer | Where | Lives | Written by | Holds |
|---|---|---|---|---|
| the user's word | their answers, kept in the spec while building and in the graph after | until they change it | the user | what they decided |
| the truth | the code and its tests; `behavior.md`, `architecture.md`, `codemap.md` | always, edited in place | the engineers; the close planner; a program for the map | what the system does today |
| the version | `docs/agent/v<N>/`, and the commits marked `(v<N> T<id>)` | until close | the plan planner and the engineers | the work in progress, enough to resume it |
| the memory graph | `docs/agent/memory.md` and `docs/agent/memory/` | until false or replaced | the close planner, only | what the code cannot show |
| candidates | the `Learned` lines of the reports | until close | any agent | proposals: never used until admitted |
| history | `docs/human/v<N>.md` and git | for good | the close planner | what happened: evidence, never the truth of now |

An agent's own context is the smallest layer of all. It lives for one job, and holds only its message and what it reads.

## The graph

The folders are the kinds of things the memory keeps. A note's folder is its kind.

```
docs/agent/
  memory.md                 the router: every note by kind, with what it is about. Read first
  memory/
    decisions/              a choice, why, and when to look at it again
      money-in-cents.md
    conventions/            how this project does something no check enforces
    traps/                  what goes wrong, why, and the way round it
      windows-utf8-output.md
    facts/                  something true around the code that the code does not show:
                            an outside system, a limit, who to ask
    superseded/             a decision that was replaced, kept for why it changed
```

A note, from `templates/note.md`:

```
---
name: money-in-cents
description: amounts are whole cents everywhere, never floats
about: src/domain, src/adapters/http
source: user, v3 question 2
since: v3
---

Amounts are whole cents in the domain, the database and the API.

Why: a refund came out a cent wrong with floats (v2 T3, test_refund_rounding).
Look again when: a currency without cents is added.

Links: because [[float-rounding-trap]] · see [[api-error-body]]
```

- `name` is the file name without `.md`: a few words in kebab case, unique across all the folders.
- `description` is one line that lets an agent decide from the router whether to open it.
- `about` is the parts of the project it concerns: folders, modules or files, or `everywhere`.
- `source` is who said or showed it, and where: `user, v3 question 2`, `v2 T1, pytest test_refund_rounding`, `reviewer, v4`, `src/money.rs:40`. No source, no note. A source that starts with `user` makes it the user's note: see "Who may change a note".
- The body is a few lines: the fact, then `Why:`, the reason or the mechanism behind it. A decision ends with `Look again when:`, and any other note may: the version, number or event after which it may no longer hold. A trap says what to do instead.
- `Links:` points to other notes with `[[name]]`, each with its reason: `because`, `replaces` or `see`. The links are what make it a graph. Any viewer that follows `[[name]]` links, such as Obsidian, draws it.

## The router

`docs/agent/memory.md` holds no facts, only routes. It starts from `templates/memory.md`, and its first paragraph, which tells every agent how to use it, is kept word for word.

It has one section per folder, in this order: Decisions, Conventions, Traps, Facts, Superseded. Each lists the notes in that folder, one line each:

```
## Decisions

- [money-in-cents](memory/decisions/money-in-cents.md) — amounts are whole cents everywhere · about: src/domain, src/adapters/http
```

## Reading it

Every agent, at the start of its job:

1. Read `docs/agent/memory.md` whole. It is short: one line per note.
2. Open every current note whose `about` covers a part your job touches or is `everywhere`, and any other whose line bears on your job. Follow their links one step.
3. A note is a hint. Check it against the code before you build on it. When they disagree, the code wins: say so under `Learned`.
4. A note in `superseded/` is read only to learn why something changed. It never decides anything.

## Writing it

Only the step that closes a version writes the graph, once the version is done: the close planner in `/vibe`, or the Record stage in `/manual`. So does the planner that maps a project the first time, with what it had to find out the hard way. A note is never written by the agent that found it, and never during a version.

The candidates are each `Learned` line in the engineers', the simplifier's and the reviewer's reports, a note an agent reported wrong, and each answer the user gave that a test cannot prove, such as a look, a name, a choice of tool or a trade-off. A rule a test proves goes to `behavior.md` instead.

For each candidate, first read the router and the notes about that part, then do one of four:

| Do | When |
|---|---|
| nothing | the code, the tests, `behavior.md`, `architecture.md` or git already show it; it will not matter again; or nothing showed it but a guess |
| add a note | it is new, and its source showed it: the user's answer, a command and what it printed, a reviewer's finding, a `file:line`. Put it in the folder of its kind, and its line in the router's section for that folder |
| update a note | a current note already holds this fact. Change it, and its source, in place |
| supersede a decision | a decision changed. Write the new note with `replaces [[old]]` and why. Move the old note to `superseded/`, add the line `Replaced by [[new]] in v<N>: <why>` to it, and move its router line to Superseded. It is kept, so the reason for the change is not lost |

- One fact per note. Two facts are two notes, linked.
- Link each new note to the notes it explains or depends on.
- Two lessons that disagree each keep the condition they were seen under, in `about` or in the body, such as `with more than 10,000 rows`. Neither wins everywhere. When the conditions cannot be told apart, write neither: put the question under `Next` for the user.
- Most candidates end as nothing. A version that adds many notes is building memory debt, not learning.

### Who may change a note

- The user's notes, those whose source starts with `user`, are changed, superseded or deleted only by the user's word: a later answer, or a request. When the code or a run seems to contradict one, leave it, and put it under `Next` with what contradicts it. The user decides.
- Every other note is the agents': the close planner fixes, supersedes or deletes it from the evidence, as above.
- The user's word is kept as they gave it. When a note and the user disagree, the user's version is the note.

## Forgetting

- A note that became false is deleted with its router line: a trap whose cause is gone, a convention the code no longer follows, a fact that stopped being true. Git keeps it.
- A note an agent reported wrong is fixed from the code, or deleted.
- A note whose `about` names a part that no longer exists, or whose `Look again when` has come, is checked against the code and fixed or deleted.
- Age alone never deletes a note, and neither does going unused. Only being false or replaced does.
- The user's notes are never forgotten by an agent: they go under `Next` instead, as "Who may change a note" says.
- A wrong note is worse than none.

## The check

Run at close, after the graph is written. Each line prints nothing when the graph is whole.

```bash
r=docs/agent/memory.md; m=docs/agent/memory
ls "$m" | grep -vxE 'decisions|conventions|traps|facts|superseded' | sed 's/^/not a kind: /'
find "$m" -name '*.md' | sed 's#^docs/agent/##' | while read -r p; do grep -qF "]($p)" "$r" || echo "not in the router: $p"; done
grep -o '](memory/[a-z]*/[a-z0-9-]*\.md)' "$r" | sed 's#^](##; s#)$##' | while read -r p; do [ -f "docs/agent/$p" ] || echo "no such note: $p"; done
grep -rhoe '\[\[[^]]*\]\]' "$m" | sort -u | tr -d '[]' | while read -r n; do [ -n "$(find "$m" -name "$n.md")" ] || echo "broken link: $n"; done
find "$m" -name '*.md' | while read -r f; do grep -q '^source: ' "$f" || echo "no source: $f"; done
```

## Loading it

So that every session starts from it, the project's `CLAUDE.md` has the line `@docs/agent/memory.md`, and its `AGENTS.md` has the line "Read docs/agent/memory.md before working here". Add each once.

## An old memory.md

A `docs/agent/memory.md` that holds facts instead of routes is from before: it has lines with no `](memory/` link in them. Whoever writes docs next moves it, before anything else: the planner in `/vibe`, or the session in `/manual`. Each of those lines becomes a note in the folder of its kind: a line under Decisions to `decisions/`, under Conventions to `conventions/`, under Traps to `traps/`, with the line's source as its source (or `memory.md, before v<N>` when it has none). Then `memory.md` is rewritten as the router, in the same docs commit.
