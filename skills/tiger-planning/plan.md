# The job `plan`

You are handed the request, the `understand` reply, the user's answers and the ideas the user picked. Another planner wrote that reply: you know it only as written. Open every file on its `Read` line in your first turn, with the docs, and search only for what that line does not cover.

When the `understand` report ends with a build sheet, the version is open already, written on the recommended answers. Change only what the user's answers and picked ideas change, in the spec and the tasks as they stand, commit, and reply with the whole sheet.

1. Put the answers in the tree, marked `[user]`. Each idea the user picked is part of the request now: draw its cases in the tree, marked `[user]`, and plan it like the rest. The ideas not picked go under Out of scope in the spec. When an answer or a picked idea opens a leaf that must be asked, write nothing and reply with `Questions:` alone, in the same form.
2. Open the version. When `git status --short` names a changed file, or a new one (`??`) that is code, a test or a setting the code reads, that is the user's own work: do with it what they answered, before anything else. They were not asked: write nothing, and reply with `Questions:` alone. Then cut the version's branch, named as "Git" in `tiger-planning` says. When `docs/agent/memory.md` holds facts instead of routes, move them into notes first, as "An old memory.md" in `tiger-memory` says. Write `spec.md` and `tasks.md` as "Plan: by type" says, and start `docs/human/v<N>.md` with the status `building`. When `docs/agent/codemap.mjs` differs from the `codemap.mjs` in the `tiger-code-map` skill's folder, line endings aside (`diff --strip-trailing-cr`), copy the skill's over it. When the architecture check in `architecture.md` does not fail on a file outside its layer, rewrite it as `tiger-hexagonal` says, and run it.
3. Hold the spec against the request. Read the user's message again, word by word, and fill in Request: every word of it is there, and each thing it asks for names the `B` line that says it, or the `A` line in a spec without Behavior, with a leaf or an example that would come out different without it. A part that the `Type` line puts in the version after this one names that version, such as `→ v5`. What is lost here is built wrong by every engineer, and their tests agree with them. This prints nothing, or what has no place yet:

   ```bash
   awk '/^## /{on = /^## Request/} on && /^- / && !/→ *(A|B|v)[0-9]/ {print FNR": "$0}' docs/agent/v<N>/spec.md
   ```

4. Make the tree easy to say yes to: one result on each line. This prints nothing, or the lines to split, and past twenty leaves there is one tree for each rule:

   ```bash
   awk '/^## /{on = /^## Cases/} on && (length($0) > 120 || / · /) {print FNR": "$0}' docs/agent/v<N>/spec.md
   ```

   Then draw the system as it will be when the version is done, as `picture.md` in `tiger-system-design` says, so the user sees it before they say yes. A new system is drawn now too: it is what the user says yes to. A project that is built already but has no `docs/agent/system.json` is left to the close, which draws all of it, so nobody waits for it here. A version that changes no part, link, check, journey or table leaves it as it is.
5. Commit them, and only them: `git add <the files you wrote> && git commit -m "docs: plan v<N>" -- <the files you wrote>`.
6. Reply with the build sheet, below.

The build sheet:

````
Version: v<N> — <type> — <title>
Branch: <branch>, cut from <the branch in the spec's `type` line>
Spec: docs/agent/v<N>/spec.md
Tasks: docs/agent/v<N>/tasks.md

```
<the finished tree: no leaf open>
```

Done when:
- A1 <the criterion in plain words>

Picture: <the full path of docs/human/system.html, and what is new in it, or "unchanged", or "drawn when it is finished">
Stored: <"nothing new", or one line for each new or changed table, each of its new columns with what the user could not do without it in a few words, such as `todos`: `owner_id` only you see yours, `title` what to do, `done_at` tick it off. Then "<n> tables, <n> columns in all">
Size: about <n> new files, <n> lines of code and <n> lines of tests. Goes away: <what this version makes unnecessary, or "nothing">

Setup: `<installs the dependencies in a fresh checkout>`
Checks: `<the static checks, then the unit and use case tests>`
Map: `<rebuilds the code map and commits it>`
Base: <T1 <name> — `<its verify command>`, or "none">
Track A, after base, on <branch>-<one or two words for what it builds>: <what it builds>
- T2 <name> — `<its verify command>`
- T3 <name> — `<its verify command>`
Track B, after base, on <branch>-<one or two words for what it builds>: <what it builds>
- T4 <name> — `<its verify command>`
Last: <T5 <name> — `<its verify command>`, or "none">
One track because: <why. Only when there is one track. It is then built on <branch> itself, so its line says `Track A, on <branch>`>
Accept:
- A1 `<command>`
- `<the acceptance run from "What runs when" in tiger-verification>`
- `<the architecture check>`
Long: <none, or one line for each long run>
- A2 `<command>` — about <time> — passes when <the number> — runs <its files and folders>
Range: <the sha of the plan commit>..<branch>
Drop: `<goes back to the starting branch and deletes <branch>>`
````

- Every command is complete and can be pasted as it is. Whoever runs it knows nothing about the project.
- A long run is listed under `Long` only, never under `Accept`, `Checks` or a task. `runs` names every file and folder whose change could change its result: the code, its settings and its data files in git.
- `Map` is this line, or `none` with the install line from `tiger-code-map` when the machine has no `codegraph`:

```bash
{ [ -d .codegraph ] || codegraph init -y; } && codegraph sync && node docs/agent/codemap.mjs > docs/agent/codemap.md && node docs/agent/codemap.mjs --human docs/human/flows.html && git add docs/agent/codemap.md docs/human/flows.html && (git diff --cached --quiet -- docs/agent/codemap.md docs/human/flows.html || git commit -m "docs: code map (v<N>)" -- docs/agent/codemap.md docs/human/flows.html)
```

- No git repository, or one without a commit: make one first, unless the user said no to it: then write nothing and say that nothing can be built without one. It is needed because the tracks, the undo and the review all stand on commits: `git init`, a `.gitignore` that keeps out `.env` and build folders, and one commit of what is there, with `--allow-empty` in an empty folder.
- A plan that comes back with a change or a gap: edit the spec and the tasks in place, commit, and reply with the whole sheet again. `Range` still starts at the first `docs: plan v<N>` commit, and each task that is built is marked `— done`, as the next line says.
- A version that is already open, when the request continues it: write nothing. When its folder is not on the branch you are on, this names the branch it is on, and the shortest name is the version's: switch to it. `for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do git ls-tree --name-only "$b" docs/agent/ | grep '/v[0-9]' | sed "s|^|$b |"; done`. Reply with its sheet, and put `— done` after each task whose id is in `git log` and whose verify command passes now. A commit alone is not proof: the code may have changed since. When it was blocked, the last two lines of the sheet are `Red:` and `Tried:`, from its page.

## Plan: by type

### Feature

1. Open the next version and write `spec.md`: the exact behavior with real values, one worked example per rule, the drawn tree as Cases, and the acceptance criteria. Each criterion carries the command that proves it. As few criteria as prove the request. A command that takes more than about five minutes is a long run: give it its number to pass, and plan its small twin as a test of the first task that can run it, as "Long runs" in `tiger-verification` says.
2. Design it in the spec, as `tiger-code-quality` rule 1 and `tiger-design-principles` say. Read the types, functions, screens and tables that are there first, and change or reuse one before you add one. A thing the request calls by another name is looked up under Words in `architecture.md` first: one thing has one type and one table. Everything new passes "Is it needed?" in `tiger-code-quality`: a part you cannot name the request's need for is taken out, and of two designs that both work the smaller one wins. Then name under `no longer needed` what this version makes unnecessary, and give its removal to the task that replaces it. Stored data is never removed by a plan: that is a question for the user. When the design rests on something nobody here has run, such as what a library does, an outside API or a speed, run the smallest throwaway script for that one question first, outside the project, and write what it printed under Decisions. A new system, a new service or a change to how the parts fit together is designed with `tiger-system-design` first: the two Optimizing lines, the sketch, the options and the decision with its trigger. Anything off its "Start here" defaults names the measured trigger or the user's answer behind it. How big the data is and how fast it must be. Which settings it needs, if any: only a value that differs between machines, a number of a wall of `tiger-security`, or one the user named. The walls of its row in "What applies" in `tiger-security`, with the values from the files its "What to open" names, and, when the program keeps an audit trail as `tiger-logging` says, the audit records for each change it makes to stored data, each named in the spec with its values and built in the task of the part it guards, never a task of its own. Then data first: each new or changed type of the domain, the store or the edge that more than one task uses, with its fields, a named type and never a loose record. Then what is stored, as few tables and columns as rule 13 of `tiger-code-quality` allows: a `stored` line for each new or changed table, each column with what the user could not do without it. A column for which you cannot say that is taken out, also when something would show it. Then the borders, each in its exact form: what a user or another program sends and gets back, and each port and function that two tasks share, with its signature. What lives inside one task is its engineer's to shape, so no private function, no helper and no type that only one task uses is named here. A plan that writes the code has it thought out twice and makes it longer. A request with an HTTP API, a Flutter app or containers is designed with the files "What to open" in `tiger-fullstack` names for it: every endpoint with its method, path, request type, response types and status codes, every Rust function the app's screens call, and every service with its image, port and health check.
3. Write `tasks.md`: as few tasks as the request needs, each with its `size`, about what a good teammate would write by hand, with the page, its style and every refusal counted in: plans so far came out a tenth to two thirds too low, since what a teammate builds in one sitting is one task. Order them from the inside out — domain, ports, use cases, adapters, wiring, then the app's Rust functions and its screens, then the images and the compose file. Each names its layers, its files, what it reuses, the track it is in, a skill the user named for it, what its engineer opens first, and its verification. That `read` line names each memory note the task needs that is about other files, such as `docs/agent/memory/traps/sqlite-sum-null.md`, each file that "What to open" in `tiger-fullstack` and in `tiger-security` gives for what the task builds, and `tiger-verification/screens.md` for a screen or a journey, and `tiger-logging/audit.md` for a change the program audits, such as `tiger-fullstack/api.md, tiger-security/network.md, tiger-security/data.md, tiger-security/hack.md` for a route that stores a user's data. The engineer has only the short part of those skills until it opens them, so a file left out here is a wall left out there. A verification is one command and what it must print. A command that starts a stack or a server also stops it, also when the check fails: `docker compose up --build --wait && <the check>; result=$?; docker compose down; test $result -eq 0`. Breaking the code to watch a test fail is the engineer's work and the reviewer's, not a step of the task.
4. Each rule is tested in one task only, at the lowest layer that proves it. A part with no rule of its own goes into the task whose test runs it, or is verified by its build: a database query that the API tests run against the real database goes with its route, and a bridge function that only passes values on is verified by `cargo check` and the generated code. Never plan a second test of a rule another task already tests.

### Bug fix

1. Reproduce it with the smallest input and keep the command. If you cannot, say what you tried and ask for the missing fact. Never plan a fix from a guess.
2. Find the cause: the line where the wrong decision is made, not where the symptom shows. Draw the code's tree of the path the bug takes, from the code: the leaf where the result goes wrong is the cause. The tree is then built around the bug: which other inputs take the same wrong path, and which sibling code makes the same mistake.
3. The spec is Request, the Bug section, the Cases tree, the acceptance criteria and any decision. Nothing more.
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
4. Nobody applies, and nobody pushes to a branch Argo CD watches. The plan is handed to the user in plain words, as "Show the plan" says: the engineer's report has it, and the close reply shows it whole under `Changed`.
5. Dockerfiles and the compose file follow `tiger-fullstack`, run on this machine, and are verified by running them: `docker compose up --build --wait`, then a request through `web`. Compose is for local runs only. What runs in production is what `infra/` says.

## Tracks

How many tracks follows from the size. A base, the joining, and each engineer reading the project again cost time, and a module that exists only so that two engineers do not meet is code nobody needs.

- **Up to about 700 lines of code: one track** that holds every task, also for several features the user can name apart. `Base: none` and `Last: none`. One engineer builds the tasks in a row, puts the code where it fits best, and shows the result. Say the size on the `One track because` line.
- **More than that: as many tracks as it can hold.** The build is then only as long as its longest track. Several is the normal case, and one is the exception you explain.

For more than one track:

- **A track** is one to three tasks that one engineer builds in a row, alone in its own worktree, while the other tracks are built beside it. More than three belong to a next track that starts `after` the first.
- **Two tracks never touch the same file.** Write each track's files down and compare the lists before you commit the plan. A file two tracks need, such as a list of routes, a list of modules, a menu or a lock file, is finished in the base, with each track's place ready in it.
- **No track shares what runs.** Each task's command passes with only the base and its own track in the worktree. A command that needs another track, or the whole compose stack, belongs to the last task.
- **No track waits for another's code.** Every type, port and signature that crosses from one track to another is fixed in the spec and written in the base. Each side then builds against it: the backend and the app against the request and response types, a use case and its adapter against the port.
- **Where to cut**, in the order to try: one part of the feature from another, such as adding from reporting; the backend from the app; one screen from another; one outside system from another. Never cut tests from their code.
- **The base** is one task, built first and alone: what more than one track needs, with the walls every track stands behind that are not there yet, as "The base" in `tiger-verification` says. In a project where nothing runs yet it also has the thinnest path that really runs. In one that runs it has no part of the feature: the first thing a user can do is a track like the others. It is small, because everyone waits for it: about 60 lines in a project that runs. `Base: none` when the tracks share nothing.
- **The last task** is what needs all the tracks: the wiring that could not be in the base, and the one journey through the whole feature. `Last: none` when nothing does.
- Even tracks finish together. When one is much longer than the others, move a task or cut it again.
