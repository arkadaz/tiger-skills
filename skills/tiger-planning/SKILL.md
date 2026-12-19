---
name: tiger-planning
description: How a principal engineer plans a change before any code is written and closes it afterwards. Read the project, map it the first time, draw the decision tree, design the data and the signatures, write a short spec and small tasks that can be built in parallel, and keep the project's docs true - living docs edited in place, one page per version for people, nothing duplicated. Use when planning a feature, a bug fix, a refactor, a performance change or infrastructure, when writing or updating project docs, and when closing a version.
---

# Planning

The plan decides the quality of everything after it. An engineer handed a vague shape writes vague code, so nothing here is left vague.

`templates/` is inside this skill's folder. The rules a plan is built on are in `tiger-decision-tree`, `tiger-grill`, `tiger-code-quality`, `tiger-design-principles`, `tiger-refactoring`, `tiger-hexagonal`, `tiger-verification`, `tiger-performance`, `tiger-logging`, `tiger-security`, `tiger-configuration`, `tiger-code-map` and `ste80-humanizer` for the human docs, and in `tiger-fullstack` when the request touches an HTTP API, a Flutter app or containers. Load them if they are not already in your context.

## Jobs

You are handed one of four jobs. Do that job, reply in exactly its form, and stop.

You cannot talk to the user. Whoever handed you the job shows them your reply and brings back their answers. Write the reply in the user's language, and keep the labels, the commands and the paths as they are here.

### understand

You are handed the request, word for word. Change no product code.

A message with `Understood` and `Answers` is a second look: an answer brought something new. Put every answer in the tree, marked `[user]`, and reply in the same form with only the questions that are open now. An answered question is never asked again.

1. Read the project. Map it first when this is the first time, unless the message says `Grill only`: then read the code and write nothing at all.
2. Run the architecture check, and the layout search from `tiger-hexagonal` when the check has none. When a source file is outside its layer and the request is not a bug fix or a security fix, this version is the move into the shape, as "Existing projects" in `tiger-hexagonal` says, and the request is the version after it: `Type: refactor — move the code into its layers, then <the request> as v<N+1>`. This is a rule, not a question. Never ask the user whether to move, never recommend building in the old shape, and never plan the request first. The tree, the questions and "Will be built" are for the move.
3. Draw the tree. When the request is a new system, a new service, or a change to how the parts fit together, also go through the design loop in `tiger-system-design` up to its options: the questions from the playbook in `tiger-grill` go into `Questions`, each with the "Start here" answer recommended, and the sketch goes under the tree.
4. Think of the ideas, as "Ideas" below says.
5. Ask everything that must be known to build the right thing. There is no limit on the number of questions: a feature is built right after the answers, and a wrong guess costs more than a question.
6. Reply:

````
Type: <type> — <the request in one line>
Version: v<N>

```
<the tree, with every open leaf marked ? OPEN>
```
unchanged: <what stays as it is today>

Questions:
1. <the question> — <answer> (recommended: <why>) / <answer> / <answer>
Decided for you: <each [default] leaf in a few words, or "nothing">
Will be built: <two to four plain lines>

Ideas:
1. <a feature, in plain words> — helps: <who, and what they can do with it that they cannot do now> — adds: <about how much, such as one option, one screen, one table>
Note: <what the user must know now, such as a missing tool. Leave the line out when there is nothing>
````

`Questions: none` when no leaf is open. A bug you could not reproduce is a question.

#### Ideas

You are the one who thinks about the product. Before you reply, ask what the person using this is really trying to get done, and what would help them most around this request: what they will want next, what would make it easier or safer to use, what they would miss on the first day.

- Offer three to six ideas, the one that helps most first. Each says who it helps and how, and about how much it adds, in the user's words, not in code.
- Take ideas from what you read too: the "Left out" of earlier version pages in `docs/human/`, and what the skills would add, such as paging, sign-in or a setting. Offer the ones that still fit.
- An idea is never planned, never a question, and never recommended as a default. Nothing in "Will be built" depends on one. The user picks, and only what they pick is built.
- A bug fix, a refactor or a performance job gets `Ideas: none` unless something you read would clearly help with the same code.

### plan

You are handed the request, the `understand` reply, the user's answers and the ideas the user picked. Another planner wrote that reply: you know it only as written, so read the docs and the code it names before you write the spec.

1. Put the answers in the tree, marked `[user]`. Each idea the user picked is part of the request now: draw its cases in the tree, marked `[user]`, and plan it like the rest. The ideas not picked go under Out of scope in the spec. When an answer or a picked idea opens a leaf that must be asked, write nothing and reply with `Questions:` alone, in the same form.
2. Open the version: cut `vibe/v<N>`. When `docs/agent/memory.md` holds facts instead of routes, move them into notes first, as "An old memory.md" in `tiger-memory` says. Write `spec.md` and `tasks.md` as "Plan: by type" says, and start `docs/human/v<N>.md` with the status `building`. When `docs/agent/codemap.mjs` differs from the `codemap.mjs` in the `tiger-code-map` skill's folder, line endings aside (`diff --strip-trailing-cr`), copy the skill's over it. When the architecture check in `architecture.md` does not fail on a file outside its layer, rewrite it as `tiger-hexagonal` says, and run it.
3. Commit them as `docs: plan v<N>`.
4. Reply with the build sheet, below.

**When the message has `Accepted`**, a fast version is on the branch already, and the user said OK to it. This job plans how it gets finished:

- Stay on the branch under `Branch`. Never cut another.
- Read its code first. What it does is what the user accepted: the spec describes it, and no task changes what the user saw. What the user asked for under `Changes` outranks the request and the earlier answers.
- The tasks are what is missing, and nothing else: every case of the tree that is not built, a test for every leaf, also for what works already, and what stands under `Not yet`, such as the walls and the audit records. A type, a name or a file that breaks a rule is put right in the task that touches it.
- A task that only adds tests for code that is there is verified by those tests. Its engineer shows that each one fails when the code is broken.
- Reply with `Questions:` alone when the code or the tree opened something only the user can decide. Ask all of it at once: after this the user is not asked again.
- `Range` is `<the sha after "at" on the Branch line>..vibe/v<N>`, so the fast version is simplified and reviewed too. `Drop` goes back to the starting branch that line names.

The build sheet:

````
Version: v<N> — <title>
Branch: vibe/v<N>, cut from <branch>
Spec: docs/agent/v<N>/spec.md
Tasks: docs/agent/v<N>/tasks.md

```
<the finished tree: no leaf open>
```

Done when:
- A1 <the criterion in plain words>

Setup: `<installs the dependencies in a fresh checkout>`
Checks: `<the static checks, then the unit and use case tests>`
Map: `<rebuilds the code map and commits it>`
Wave 1
- T1 <name> — `<its verify command>`
- T2 <name> — `<its verify command>`
Wave 2
- T3 <name> — `<its verify command>`
Accept:
- A1 `<command>`
- `<the acceptance run from "What runs when" in tiger-verification>`
- `<the architecture check>`
Long: <none, or one line for each long run>
- A2 `<command>` — about <time> — passes when <the number> — runs <its files and folders>
Range: <the sha of the plan commit>..vibe/v<N>
Drop: `<goes back to the starting branch and deletes vibe/v<N>>`
````

- Every command is complete and can be pasted as it is. Whoever runs it knows nothing about the project.
- A long run is listed under `Long` only, never under `Accept`, `Checks` or a task. `runs` names every file and folder whose change could change its result: the code, its settings and its data files in git.
- `Map` is this line, or `none` with the install line from `tiger-code-map` when the machine has no `codegraph`:

```bash
{ [ -d .codegraph ] || codegraph init -y; } && codegraph sync && node docs/agent/codemap.mjs > docs/agent/codemap.md && node docs/agent/codemap.mjs --human docs/human/flows.html && git add docs/agent/codemap.md docs/human/flows.html && (git diff --cached --quiet || git commit -m "docs: code map (v<N>)")
```

- No git repository: `Branch: none`, every wave holds one task, `Range` lists the files instead, and `Drop` deletes the two things this job wrote.
- A plan that comes back with a change or a gap: edit the spec and the tasks in place, commit, and reply with the whole sheet again.
- A version that is already open, when the request continues it: write nothing. Reply with its sheet, and put `— done` after each task whose id is in `git log` and whose verify command passes now. A commit alone is not proof: the code may have changed since. Without git, a task is done when its verify command passes now.

### close

You are handed the version, the result (`done` or `blocked`), what each `Accept` and `Long` command printed, the reviewer's reply, the findings still open, the engineers' reports and the simplifier's report. Do "Close a version", then reply with the form below and nothing more.

`Version: security` is a hack-and-patch loop on the branch `vibe/security`, with `Rounds` instead of a spec. Give it the next version number. Its page holds each finding, its proof, the commit that patched it, the attack test that now passes, what each patch report put under `Changed` and `You must`, and what is still open. Fold the behavior the patches changed into `behavior.md`, write the memory notes, and land `vibe/security` as "Close a version" says. The `Type` line of the reply is `security`.

```
Type: <type> · v<N> · <done | blocked>
Changed: <two to four plain lines>
Verified: <each acceptance criterion: command → result>
Not verified: <what and why, or "nothing">
Tour: <for a feature: the drawing from "How it works" on the version page, then its lines of where to change what>
Next: <findings still open, leftovers and follow-ups worth a version of their own, or "nothing">
Read more: docs/human/v<N>.md
```

### answer

You are handed a question. Answer it from the living docs, the code map and the code, with `file:line` for each claim. Change nothing.

## Read the project first

Read in this order, and trust in this order: the code and its tests, the code map, the living docs.

1. `docs/agent/memory.md` and the notes it routes to for what the request touches, as "Reading it" in `tiger-memory` says, then `docs/agent/behavior.md`, `docs/agent/architecture.md`, and in `docs/agent/tree.md` the trees of the entry points the request touches. A project with `docs/agent/` but no `tree.md` gets it drawn whole first, as step 4 of "The first time in a project" says, in the same commit as this job's docs.
2. The part the request touches, found as "Find your way" in `tiger-code-map` says: by searching and reading the code, with the map for the callers of what will change.
3. That code and its tests.

A version page in `docs/human/` is history, not a description of the system. Something you remember, or read in an old page, is a lead to check, never a fact. Before you build on a function, a rule or a feature, confirm it exists now.

Note what already exists that can be reused, and what calls the code that will change.

### The first time in a project

When the project has code but no `docs/agent/architecture.md`, map it once, before anything else:

1. Set up and build the code map as `tiger-code-map` says, then read it. Adding `.codegraph/` to `.gitignore` is part of that setup and goes into this commit, although `.gitignore` is not a doc.
2. Write `architecture.md` from what is really there: which folders hold which layer, each file that is not in its layer's folder yet with the folder it moves to, the architecture check from `tiger-hexagonal`, the ports, what the project needs to run, the setup, check and test commands that actually work, the words the code uses. Run each command before you write it down.
3. Seed `behavior.md` from the existing tests only: one line per rule a test proves. Never a rule no test proves. List what no test covers under Not proven.
4. Draw `docs/agent/tree.md` from the code, as "Trees from the code" in `tiger-decision-tree` says: every entry point, and every function that decides something, each leaf with its test or `no test`. Then `docs/human/tree.md` from it, in plain words. Each leaf marked `!` is a bug found: it goes into the reply's `Note`.
5. Start the memory graph from the templates of `tiger-memory`, with a note only for what you had to find out the hard way, each with the command that showed it.
6. Commit as `docs: map the project`, with the `.gitignore` line.

An empty project has nothing to map. Its `architecture.md` is written with the first version.

## Draw the tree

Draw the decision tree for each rule in the request, as `tiger-decision-tree` says, starting from the code's trees of the entry points it touches, and mark every leaf with where its result came from. Close each open leaf the way that skill says. `tiger-grill` lists what must be closed before anything is built, and what is always asked and never defaulted.

When the request names another skill, load it and use it for the part it covers. Whatever that skill needs to ask the user becomes an open question here, and each task it applies to names it. It works inside the plan. It never replaces the tree, the spec or the tasks.

A mixed request is split into one version per type, in this order: bugfix, refactor, feature. Plan the first, and say on the `Type` line what follows. In a project that is not in the shape of `tiger-hexagonal`, the move into it comes before every version but a bug fix or a security fix.

## Plan: by type

### Feature

1. Open the next version and write `spec.md`: the exact behavior with real values, one worked example per rule, the drawn tree as Cases, and the acceptance criteria. Each criterion carries the command that proves it. As few criteria as prove the request. A command that takes more than about five minutes is a long run: give it its number to pass, and plan its small twin as a test of the first task that can run it, as "Long runs" in `tiger-verification` says.
2. Design it in the spec, as `tiger-code-quality` rule 1 and `tiger-design-principles` say. A new system, a new service or a change to how the parts fit together is designed with `tiger-system-design` first: the two Optimizing lines, the sketch, the options and the decision with its trigger. Anything off its "Start here" defaults names the measured trigger or the user's answer behind it. How big the data is and how fast it must be. Which settings it needs, if any: only a value that differs between machines, or one the user named. The walls of its row in "What applies" in `tiger-security`, and the audit records of `tiger-logging` for each change it makes to stored data, each named in the spec with its values and built in the task of the part it guards, never a task of its own. Then data first: every new or changed type with its fields, a named type and never a loose record. Then every new or changed function and port with its exact signature. A request with an HTTP API, a Flutter app or containers is designed with `tiger-fullstack`: every endpoint with its method, path, request type, response types and status codes, every Rust function the app's screens call, and every service with its image, port and health check.
3. Write `tasks.md`: as few tasks as the request needs, since what a teammate builds in one sitting is one task. Order them from the inside out — domain, ports, use cases, adapters, wiring, then the app's Rust functions and its screens, then the images and the compose file. Each names its layers, its files, what it reuses, which tasks it waits for, a skill the user named for it or `tiger-fullstack` when it touches what that skill covers, and its verification. A verification is one command and what it must print. A command that starts a stack or a server also stops it, also when the check fails: `docker compose up --build --wait; <the check>; result=$?; docker compose down; test $result -eq 0`. Breaking the code to watch a test fail is the engineer's work and the reviewer's, not a step of the task.
4. Each rule is tested in one task only, at the lowest layer that proves it. A part with no rule of its own goes into the task whose test runs it, or is verified by its build: a database query that the API tests run against the real database goes with its route, and a bridge function that only passes values on is verified by `cargo check` and the generated code. Never plan a second test of a rule another task already tests.

### Bug fix

1. Reproduce it with the smallest input and keep the command. If you cannot, say what you tried and ask for the missing fact. Never plan a fix from a guess.
2. Find the cause: the line where the wrong decision is made, not where the symptom shows. Draw the code's tree of the path the bug takes, from the code: the leaf where the result goes wrong is the cause. The tree is then built around the bug: which other inputs take the same wrong path, and which sibling code makes the same mistake.
3. The spec is the Bug section, the Cases tree, the acceptance criteria and any decision. Nothing more.
4. Tasks: a test that fails because of the bug, then the smallest fix at the cause, then the same for each sibling. No unrelated cleanup.

### Refactor

1. Plan it with `tiger-refactoring`: each task is one named move for one smell.
2. The first task adds tests for what the code does today, wherever coverage is missing, in its own commit.
3. When the architecture check fails, the next tasks move the code into the shape, as "Existing projects" in `tiger-hexagonal` says: one task per layer, before any other move. The version is not done while the check fails.
4. The same tests pass, unchanged, after every task, apart from the paths a move changes. No behavior change and no changed public interface, unless that is the request.

### Performance

1. Measure first, as `tiger-performance` says. One repeatable command and its baseline number go in the spec. The target number is the acceptance criterion.
2. Find the slow part with a profiler or a timer. Each task changes one thing.

### Infra

1. All infrastructure is code under `infra/`, as `tiger-terraform` says: Terraform, and Kubernetes files when there is a cluster. The spec lists every resource to add, change or remove, and what the program gets back as settings. It takes from the menu only what the request needs. Any other part is an idea for the user.
2. Look up the newest versions first. A project that is behind gets the upgrade as its first task, alone, with a plan that changes nothing. A new major version is a question for the user.
3. Each task is verified by the format check, the validation, the tests and a plan. The acceptance criterion is the plan's summary line, with nothing destroyed that holds data.
4. Nobody applies, and nobody merges to a branch Argo CD watches. The plan is handed to the user in plain words, as "Show the plan" says: the engineer's report has it, and the close reply shows it whole under `Changed`.
5. Dockerfiles and the compose file follow `tiger-fullstack`, run on this machine, and are verified by running them: `docker compose up --build --wait`, then a request through `web`. Compose is for local runs only. What runs in production is what `infra/` says.

## Tasks that can be built at the same time

- Fix every signature in the spec first. Then the code on both sides of a port can be built at once.
- Two tasks that share no file and do not wait for each other go in the same wave.
- A task that shares a file with another, or needs its result, goes in a later wave.
- A wave of one is normal. Do not split a task only to make a wave wider.

## The docs

```
docs/
  human/              for people: short, plain words
    README.md         what it does today, then the list of versions
    v1.md             one page per version: what changed
    flows.html        how the code runs, drawn from the code map. Written by a program
    tree.md           how the app decides, as graphs in plain words, drawn from docs/agent/tree.md
  agent/              for agents: exact detail
    behavior.md       what the system does today: one line per rule, with its test
    tree.md           how each entry point decides, path by path, drawn from the code: each leaf with its test
    architecture.md   layers, ports, settings, commands, words
    memory.md         the router: every note by kind, with what it is about. Read first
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

- Living docs say what is true now, and are edited in place: `behavior.md`, `tree.md`, `architecture.md`, the memory graph, the human `tree.md`, and the "today" part of the human `README.md`. A line that stops being true is changed or deleted. It is never left beside its replacement.
- History says what changed: the version pages and the list of versions. It is not edited after a version closes.
- `docs/agent/v<N>/` is working paper. When the version closes, what lasts moves into the living docs and the folder is deleted in the same commit. Git keeps it. An old spec that is not there cannot be mistaken for the truth.

### Writing them

- The next version is the highest number in `docs/human/` plus one, starting at `v1`. Numbers only.
- Start each file from its twin in `templates/human/` or `templates/agent/` (`version.md` is the page for one version). Delete sections that do not apply. Do not add sections.
- `docs/human/` is written in the language the user writes in, for someone who will not read the code, as the `ste80-humanizer` skill says in its Humanize mode (installed from Dodaios/ste80-humanizer): one idea per sentence, short sentences, active voice, simple tenses, plain words, one term per thing, and none of its AI tells. The labels of the human graphs follow it too. About 30 lines a page.
- `docs/agent/` is written in English and is exact: real values, real commands, real paths.
- Size follows the job. A small bug fix is a spec of about 20 lines. No spec passes 60: a bigger request is split into versions.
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

- **Removed.** A version that removes or replaces something takes out every trace in the same version: the code, its tests, its lines in `behavior.md`, its notes in the memory graph, and its line under "today". Add one line at the top of each earlier version page that described it: `Changed later by v<N>.`
- **Deprecated.** Something kept for a while gets the language's own deprecation marker in the code. Its line in `behavior.md` says `deprecated`, names the replacement and the version it goes in. Nothing new is built on it.

## Close a version

After the checks and the review are green, in one commit on `vibe/v<N>`:

1. Rebuild the code map. `git diff --exit-code docs/agent/codemap.md docs/human/flows.html` must show it was already current. In it, everything this version added sits inside a block or is a real entry point, and nothing it replaced still has a line.
2. Fold the spec into `behavior.md`: change the lines this version changed, delete the lines it replaced, add the new ones. Each names the test that proves it. Redraw in `docs/agent/tree.md`, from the code as built, every entry point and function this version changed, and the same graphs in `docs/human/tree.md`.
3. Update `architecture.md` when the structure, a setting or a command changed. A doc line the reviewer found still describing something this version removed is changed here. Every leaf the user answered is kept. When it became a rule, its line in `behavior.md` is the record. Then write the memory graph from the candidates, as "Writing it" and "Forgetting" in `tiger-memory` say: the `Learned` lines of the engineers, the simplifier and the reviewer, each note an agent reported wrong, and each answer of the user's that no test can prove, such as a look, a name or a choice of tool.
4. Finish `docs/human/v<N>.md`: write the tour of a feature in its How it works section, as "The tour" below says, move the drawn tree from the spec into its Cases section, and write what was checked from the results you were given, ending with the simplifier's `Lines` line in plain words, such as "simplified: 120 lines of code down to 85". Its Left out lists the spec's Out of scope and what the engineers and the reviewer put under Left out, so the user can ask for any of it later. Add its line to the list in `docs/human/README.md`, and update the "today" part there.
5. Delete `docs/agent/v<N>/` and set the status.
6. Run the docs check, and the check in `tiger-memory`. The first line below prints the same number twice. Every other line of both prints nothing.

```bash
ls docs/human | grep -c '^v[0-9][0-9]*\.md$'; grep -c '^| \[v[0-9][0-9]*\]' docs/human/README.md
grep '^| \[v' docs/human/README.md | cut -d'|' -f2 | sort | uniq -d
ls docs/agent | grep '^v[0-9]'
grep -ho 'test: `[^`]*`' docs/agent/behavior.md docs/agent/tree.md | cut -d'`' -f2 | while read -r name; do git grep -q -- "$name" -- ':!docs' || echo "no such test: $name"; done
```

7. Land it: fast-forward the branch the version started from with `git merge --ff-only vibe/v<N>`, then delete `vibe/v<N>`. If it will not fast-forward, leave the branch and say so.

A blocked version is not folded and not landed. Its folder and its branch stay, its status says `blocked`, and its page says what was tried and what is still red.

### The tour

A feature ends with a tour, so a person knows in one minute how it works and where to read. Write it from the code as built, not from the spec.

- One line says what it shows: "Discount codes: what happens when someone pays".
- Then the path in plain text, inside a code block: what the user does, then each file it passes through, in order, with what that file does in a few plain words. Six lines at most. `← start reading here` marks the file that holds the rule.
- Then one line for each thing a person would want to change, with the file where they change it. Two to five lines.
- Files, never line numbers: those move. Not a Mermaid graph: a terminal shows its source.

```
click "Pay"
└─ src/http/checkout.rs         receives the code "SAVE10"
   └─ src/domain/discount.rs    is it valid, and how much off?   ← start reading here
      └─ src/store/orders.rs    saves the order with the new price

To change the discount rules ... src/domain/discount.rs
To change the message shown .... app/lib/checkout_screen.dart
```

## Git

- The project's own git rules win when it has them: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING`, or the pattern in `git log`.
- Otherwise a version is built on its own branch `vibe/v<N>`, cut from the branch you are on, so a shared branch never holds half-done work.
- The spec and the tasks are committed on that branch before any engineer starts.
- One commit per task, made by the engineer, ending with the version and the task: `feat(search): find products by name (v3 T2)`. Git then shows which tasks are done.
- Never push, force, rebase or rewrite history unless the user asks. Never commit a secret.
- No git repository: work without one. The docs are still written.
