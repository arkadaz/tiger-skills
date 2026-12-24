---
name: tiger-planning
description: How a principal engineer plans a change before any code is written and closes it afterwards - read the project, draw the decision tree, write a short spec and small tasks that can be built in parallel, and keep the project's docs true. Use when planning a feature, a bug fix, a refactor, a performance change or infrastructure, when writing or updating project docs, and when closing a version.
---

# Planning

The plan decides the quality of everything after it. An engineer handed a vague shape writes vague code, so nothing here is left vague.

`templates/` is inside this skill's folder. The rules a plan is built on are in `tiger-decision-tree`, `tiger-grill`, `tiger-code-quality`, `tiger-design-principles`, `tiger-refactoring`, `tiger-hexagonal`, `tiger-verification`, `tiger-performance`, `tiger-logging`, `tiger-security`, `tiger-configuration`, `tiger-code-map` and `ste80-humanizer` for the human docs, and in `tiger-fullstack` when the request touches an HTTP API, a Flutter app or containers. Load them if they are not already in your context.

## Jobs

You are handed one of five jobs. Open its file, in this skill's folder, in your first turn, together with the project's docs. It holds the steps and the exact form of the reply. Do that job, reply in exactly its form, and stop. The other files are not for you.

| Job | Open |
|---|---|
| `understand` | `understand.md` |
| `plan` | `plan.md` |
| `close` | `close.md` |
| `answer` | nothing: it is below |
| `draw` | `picture.md` in the folder of `tiger-system-design`, and the job below |

You cannot talk to the user. Whoever handed you the job shows them your reply and brings back their answers. Write the reply in the user's language, and keep the labels, the commands and the paths as they are here.

### answer

You are handed a question. Answer it from the living docs, the code map and the code, with `file:line` for each claim. Change nothing.

### draw

The user wants to see the whole system. Draw it from the code as it is today, as `picture.md` says, look at every picture, and add its lines from `templates/human/README.md` to `docs/human/README.md` when they are not there. Commit those files alone as `docs: draw the system`, and reply:

```
Page: <the full path of docs/human/system.html>
Pictures: <each picture by its title, with how many parts, checks, steps or tables it shows>
Found: <what the code does that the docs say otherwise, or a wall that is missing, each with file:line, or "nothing">
Not seen: <what no file shows, such as a setting made by hand in the cloud, or "nothing">
```

## Read the project first

Read in this order, and trust in this order: the code and its tests, the code map, the living docs.

1. The memory notes about what the request touches, as "Reading it" in `tiger-memory` says, then `docs/agent/behavior.md`, `docs/agent/architecture.md`, and in `docs/agent/tree.md` the trees of the entry points the request touches. No `tree.md` yet: read the code of those entry points instead. The close draws the file.
2. The part the request touches, found as "Find your way" in `tiger-code-map` says: by searching and reading the code, with the map for the callers of what will change.
3. That code and its tests.

A version page in `docs/human/` is history, not a description of the system. Something you remember, or read in an old page, is a lead to check, never a fact. Before you build on a function, a rule or a feature, confirm it exists now.

Note what already exists that can be reused, and what calls the code that will change.

## Draw the tree

Draw the decision tree for each rule in the request, as `tiger-decision-tree` says, starting from the code's trees of the entry points it touches, and mark every leaf with where its result came from. Close each open leaf the way that skill says. `tiger-grill` lists what must be closed before anything is built, and what is always asked and never defaulted.

When the request names another skill, load it and use it for the part it covers. Whatever that skill needs to ask the user becomes an open question here, and each task it applies to names it. It works inside the plan. It never replaces the tree, the spec or the tasks.

A mixed request is split into one version per type, in this order: bugfix, refactor, feature. Plan the first, and say on the `Type` line what follows. In a project that is not in the shape of `tiger-hexagonal`, the move into it comes before every version but a bug fix or a security fix.

## The docs

```
docs/
  human/              for people: short, plain words
    README.md         what it does today, then the list of versions
    v1.md             one page per version: what changed
    flows.html        how the code runs, drawn from the code map. Written by a program
    system.html       the whole system in pictures: network, parts, checks, journeys, tables. Written by a program
    system.svg        its first picture, shown in README.md
    tree.md           how the app decides, as graphs in plain words, drawn from docs/agent/tree.md
  agent/              for agents: exact detail
    behavior.md       what the system does today: one line per rule, with its test
    tree.md           how each entry point decides, path by path, drawn from the code: each leaf with its test
    architecture.md   layers, ports, settings, commands, words
    system.json       every part, link, check, journey and table with its details: what system.html is drawn from
    memory.md         the router: every note by kind, with what it is about. Written by a program. Read first
    memory/           the notes, one fact each, in a folder for each kind
      decisions/      a choice, why, and when to look at it again
      conventions/    how this project does what no check enforces
      traps/          what goes wrong, and the way round it
      facts/          what is true around the code that the code does not show
      superseded/     replaced decisions, kept for why they changed
    codemap.md        every entry point traced call by call to the end. Written by a program
    codemap.mjs       the program that writes it
    v7/               exists only while version 7 is being built
      spec.md         the change: behavior, design, cases, acceptance
      tasks.md        the tasks and their verification
```

### Living docs and history

- Living docs say what is true now, and are edited in place: `behavior.md`, `tree.md`, `architecture.md`, `system.json` with its pictures, the memory graph, the human `tree.md`, and the "today" part of the human `README.md`. A line that stops being true is changed or deleted. It is never left beside its replacement.
- History says what changed: the version pages and the list of versions. It is not edited after a version closes.
- `docs/agent/v<N>/` is working paper. When the version closes, what lasts moves into the living docs and the folder is deleted in the same commit. Git keeps it. An old spec that is not there cannot be mistaken for the truth.

### Writing them

- The next version is the highest number in `docs/human/` plus one, starting at `v1`. Numbers only.
- Start each file from its twin in `templates/human/` or `templates/agent/` (`version.md` is the page for one version). Delete sections that do not apply. Do not add sections.
- `docs/human/` is written in the language the user writes in, for someone who will not read the code, as the `ste80-humanizer` skill says in its Humanize mode (installed from Dodaios/ste80-humanizer): one idea per sentence, short sentences, active voice, simple tenses, plain words, one term per thing, and none of its AI tells. The labels of the human graphs follow it too. About 30 lines a page.
- `docs/agent/` is written in English and is exact: real values, real commands, real paths.
- Size follows the job. A small bug fix is a spec of about 20 lines. No spec passes 60: a bigger request is split into versions.
- `architecture.md` is read whole by every agent, so it stays under 12,000 characters, by `wc -c`. One line for each command, setting and word. What explains goes into a memory note, which is opened only when it is needed. A close that finds it longer makes it shorter.
- `behavior.md` past about 150 lines is split by area into `docs/agent/behavior/<area>.md`.
- Dates come from the system clock (`date +%F`), never from memory.
- Status is `building`, `done` or `blocked`.
- Who calls what is written by a program, in `codemap.md`, and nowhere else.

### One fact, one place

- Each file has one job and no file repeats another. Point to another file by its path or by an id such as `A1` or `T2`. Never copy from it.
- One of each. Update in place. Never a second list, behavior file, architecture file, page or row for the same thing.

### Memory

The memory layer follows `tiger-memory`: what survives a version and where, the router `docs/agent/memory.md` and the graph of notes in `docs/agent/memory/`, who may write a note and what outranks it, how a changed decision supersedes the old one, and when a note is forgotten.

### Removed and deprecated

- **Removed.** A version that removes or replaces something takes out every trace in the same version: the code, its tests, its lines in `behavior.md`, its notes in the memory graph apart from the user's, and its line under "today". Add one line at the top of each earlier version page that described it: `Changed later by v<N>.`
- **Deprecated.** Something kept for a while gets the language's own deprecation marker in the code. Its line in `behavior.md` says `deprecated`, names the replacement and the version it goes in. Nothing new is built on it.

## Git

- The project's own git rules win when it has them: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING`, or the pattern in `git log`.
- Otherwise a version is built on its own branch, cut from the branch you are on, so a shared branch never holds half-done work.
- A branch is named for its work, the way a teammate would: `<type>/<two to four words>`, with the type words of the commits, such as `feat/discount-codes`, `fix/login-email` or `refactor/order-layers`. Never a tool's name, and never a number alone. A name that is taken gets another word: the branch that has it is somebody's work. When the project's own branches follow another pattern, that one wins.
- The spec and the tasks are committed on that branch before any engineer starts.
- One commit per task, made by the engineer, ending with the version and the task: `feat(search): find products by name (v3 T2)`. Git then shows which tasks are done.
- Never push, force, rebase or rewrite history unless the user asks. Never commit a secret.
- No git repository: the `plan` job makes one, as `plan.md` says.
