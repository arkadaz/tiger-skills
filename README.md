# tiger-skills

Coding with an AI agent, through two commands that work the same way and differ only in who does the work.

- **`/vibe`**: you say what you want, and agents do it. A planner reads the project, draws every case as a tree, asks you what is still open and offers ideas you can pick. Engineer agents build it the way a principal engineer does, a simplifier makes the code easier to read, smaller and faster, a separate reviewer checks it, and the change is written down.
- **`/manual`**: you build it yourself, with your session as copilot and teacher. Same skills, same order, but every stage is shown first, the code comes a few lines at a time with each line explained, and nothing happens without your yes.

Both build what you asked for and nothing more, and both ask you before they guess.

## Install

Install it once, for your whole machine. There is nothing to install per project.

### Claude Code

```bash
claude plugin marketplace add arkadaz/tiger-skills
claude plugin install tiger-skills@arkadaz
claude plugin marketplace add Dodaios/ste80-humanizer
claude plugin install ste80-humanizer@ste80-humanizer
```

This brings the skills and the four agents. The last two lines install `ste80-humanizer` from its own repository, [Dodaios/ste80-humanizer](https://github.com/Dodaios/ste80-humanizer). The planner writes every page for people with it. It is not part of this kit, so it gets its updates from its author. Update with `claude plugin update tiger-skills@arkadaz`, remove with `claude plugin uninstall tiger-skills@arkadaz`. After an update, start a new session: the agents of a running session keep the rules they were started with.

### pi

```bash
pi install git:github.com/arkadaz/tiger-skills
npx skills add Dodaios/ste80-humanizer -g
```

Update with `pi update`, remove with `pi remove git:github.com/arkadaz/tiger-skills`.

### Any other agent

```bash
npx skills add arkadaz/tiger-skills -g
npx skills add Dodaios/ste80-humanizer -g
```

Update with `npx skills update -g`, remove with `npx skills remove -g`.

pi and other agents get the skills. Where an agent cannot start sub-agents, it does the planner's and the engineer's work itself, in the same order, with the same skills loaded.

To get the four agents in pi, copy `pi/agents/*.md` into `.pi/agents/` in your project, or into `~/.pi/agent/agents/` for all projects. They need a pi subagent package that reads that folder. Those packages name their fields differently, so check yours; these files use `description`, `skills` and `thinking: xhigh`, and leave the model to whatever pi has active.

### The code map tool

```bash
npm i -g @colbymchenry/codegraph
```

The agents find their way by reading the code. Before a change they list every caller from a text map of your code that a program writes. This is the program. Without it they list callers with a search and tell you they worked without the map. It sends anonymous usage stats unless you run `codegraph telemetry off`.

## Use

Open your project in the agent and type `/vibe` followed by what you want, in your own words.

```text
/vibe add CSV export to the orders page
/vibe the checkout total is wrong when a coupon is applied
/vibe split the billing module, it is too big
/vibe the product list takes four seconds to load
/vibe add a queue for outgoing emails
/vibe simplify the billing module
/vibe review this branch
/vibe secure the whole project
/vibe hack my app and patch everything it finds
/vibe how does the discount get applied?
```

In Claude Code the command's full name is `/tiger-skills:vibe`, and `/vibe` finds it. In pi it is `/vibe`. In other agents it is `/vibe` or `/skill:vibe`.

### Building it yourself, with a copilot: `/manual`

```text
/manual add CSV export to the orders page
```

`/vibe` hands the job to the agents. `/manual` does the same job with you at the center and your session as the copilot. It uses the same skills, and every stage is explained in plain words and waits for your say.

A feature is built working first, as in `/vibe`:

```
1  UNDERSTAND   it draws every case, asks all it needs, and offers ideas
2  DESIGN       the types and functions, shown before any code
3  MAIN PATH    every file that will change and how, then built together, line by line
4  TRY IT       it runs it and shows you: you say "OK", or what to change
5  THE REST     a second plan for the other cases, errors and security, built the same way
6  CHECK        checks, simplify, long tests once, an independent review if you want one
7  RECORD       the docs, then a tour: how it works, where to change what, what you learned
```

A bug fix, a refactor, performance, security and infrastructure have one plan. So does a feature asked with `/manual full ...`.

The code is written one small piece at a time, such as one test or one function. Your session shows the whole piece where it goes, then explains it line by line before it is written. A line that does the work gets the full explanation: what it does, every word and symbol in it, what it does to a real value from your cases, why it is there, and the other way it could be written and why not. A plain line, such as an import, gets one short line. Then it waits. You say write it, change it, explain more, skip, or "I'll write it", and only then does anything happen. After each piece it runs the tests and shows the result. Say "line by line" to go one line per yes, or "bigger steps" for a whole function with its test. Nothing is written, installed or committed without your yes.

It also teaches as it goes, so you learn how, not just get the code. Each stage opens with why it exists. Each line comes with the idea behind it, such as test first or a rule kept apart from the database. Now and then it offers you the next small piece to write yourself, with a hint, then reads it and explains. Say "less explaining" or "teach me more" to change the depth. It ends with what you learned, one line per idea, with the file where you can see it.

### What happens

You never pick a mode. It classifies the request and tells you in one line, such as `Type: bugfix — checkout total ignores the coupon`.

Your session is only the conductor: it starts the agents, runs the commands they hand it, shows you what came back, and asks you. It writes no code and makes no plan, so it works the same on a small model as on a large one.

**A feature is built fast first, and finished after your OK.** Most of the waste in building software is polishing something that then has to change. So you see it working before it is polished:

```
1  UNDERSTAND   the planner reads the project and draws every case
                ► you answer its questions, one at a time
2  FAST         one engineer builds a simple version that works
3  SHOW         it uses it like a real user and shows you pictures or output
                ► you say "OK", or what to change, and it builds again
4  GOOD         engineers add every case with its test, security, the audit trail
5  SIMPLIFY     an agent that did not write the code makes it easy to read
6  LONG TESTS   end to end, once, on the finished code
7  REVIEW       a fresh agent tries to break it. What it proves is fixed
8  TOUR         how it works, file by file, and where to change what.
                The docs are updated and the branch lands
```

You are needed at the ►, and at step 4 when the planner finds something new that only you can decide.

1. **Understand.** It reads the living docs, the code map, then the code and tests the request touches, and draws a decision tree of the request: every condition, every answer it can have, every path. Then you are asked everything that is still open, with a recommended answer each time, and shown its ideas to pick from. There is no limit on the questions. It ends with what it understood, for you to correct.
2. **Fast.** The main path only, but real: in the right folders, with the data in the shape it will keep, and one test. What is left for later is listed.
3. **Show.** You do not have to try anything. A screen is clicked through in a real browser, with a picture of each step. An API or a command shows what went in and what came out. Say what you want different, as often as you like.
4. **Good.** The planner writes a short spec of what you accepted and splits what is missing into tasks. Tasks that share no file are built at the same time. After every task: its own check, the static checks, and every test that is fast.
5. **Simplify.** The goal is code someone new reads once and understands. It cuts what is not needed: dead code, duplicates, a helper or layer that only passes things on, code the language already has, tests that prove the same case twice. It makes the rest plain, takes out wasted work, and times the program before and after. One move at a time, with the tests green after each. Anything that turns red afterwards undoes the simplify; it is never fixed forwards.
6. **Long tests.** Every acceptance command, then what takes very long, such as training a model. Each very long test has a small copy that takes under a minute and runs after every task, so a crash shows early. Something red is fixed before the review.
7. **Review.** A reviewer that did not write the code runs it, probes it, and proves every finding. Findings go back to an engineer once, the tests run again, and a second reviewer checks the fix.
8. **Tour.** For example:

```
click "Pay"
└─ src/http/checkout.rs         receives the code "SAVE10"
   └─ src/domain/discount.rs    is it valid, and how much off?   ← start reading here
      └─ src/store/orders.rs    saves the order with the new price

To change the discount rules ... src/domain/discount.rs
```

| You type | What is different |
|---|---|
| `/vibe add ...` | nothing: the steps above |
| `/vibe add ..., just build it` | it does not stop at step 3. You see it at the end |
| `/vibe full add ...` | planned whole first. You say yes to the plan, and there is no fast version |
| a bug fix, a refactor, a performance job, infrastructure | the same as `full`: there is nothing to look at first, and a quick guess is risky |

| It decides this is a | So it |
|---|---|
| feature | builds a simple version fast and shows it to you until you say OK, then writes a short spec of it, has every case built and tested, checks every criterion, and ends with a tour |
| bug fix | reproduces the bug, finds the real cause, has it fixed there with a test that failed first |
| refactor | pins today's behavior with tests, then has the structure changed in small named moves with the tests staying green |
| performance | measures first, changes one thing, measures again |
| infra | looks up the newest versions and pins them, writes it under `infra/` in Terraform, with Kubernetes and Argo CD files when there is a cluster, simple enough to read, and hands you the plan in plain words: what is destroyed, what is public, what holds data, what costs money. It never applies unless you ask. Docker images and the compose file are built and started on your machine to prove them. |
| chore or docs | has it done, runs the checks and tests |
| simplify | has the simplifier make the code you name easier to read, smaller and faster without changing what it does, then a reviewer checks that nothing changed |
| review | has a separate reviewer run the tests and checks, and reports problems with their proof |
| security | hacks and patches, round after round: an attacker that has read the whole codebase and infrastructure proves every hole on a throwaway copy, an engineer patches each one test-first at its cause, and a fresh attacker hits the patched code again, until a round finds nothing. You are asked once, before the first patch |
| question | answers from the code and changes nothing |
| grill | "grill me on ...": asks you the playbook questions, offers the ideas, lists your answers back, and writes nothing |

- **It asks about what is open, not about everything.** What the docs and the code already answer is not asked, and neither is anything you answered in an earlier version. Money, permissions, personal data, anything that cannot be undone, and what a new screen should look like are always asked. You can start an interview yourself with `/vibe grill me on ...`.
- **The planner brings the ideas, you choose.** It thinks about the person who will use what is built and offers what would help them: what they will want next, what would make it easier or safer. Nothing it offers is built unless you pick it.
- **It builds what you asked for and picked, and no more.** About as many files, lines and tests as a good teammate would write by hand. The skills say how to build it, never what to add. Anything an agent thinks is missing, such as a setting, a check or paging, is listed under Left out on the version's page instead of being built, and the planner offers it again as an idea next time.
- **Every agent starts fresh.** Each job is a new agent in its own context: the planner that understands, the planner that plans, each engineer, the simplifier, each reviewer and the planner that closes. Only your words, the files, the commits and the command output pass between them, never one agent's reasoning.
- **Name a skill and it is used inside the work.** `/vibe build the landing page, use skill <name>` hands that skill to the planner and the engineers. It does not replace the steps.
- **The first time in a project that already has code**, it maps the project once before doing anything else.
- **It works on its own branch**, `vibe/v<N>`, one commit per task, and fast-forwards the branch you started from when everything passes. It never pushes.
- **You can inspect the cases.** The tree is drawn in the chat, kept in the spec while the work is going on, and moved to the version's page in `docs/human/` when it is done:

```
page size?
├─ below 1 ................ refused, the size in the message      [request]
├─ 1 to 100
│  └─ items?
│     ├─ none ............. 0 pages                               [code]
│     └─ not a multiple ... one page more                         [code]
├─ above 100 .............. refused, the size in the message      [request]
└─ not a whole number ..... ? OPEN                                [ask]
```

- **It ends with a short report**: what changed, what was checked and the result, and what it could not check.

### Picking up later

Everything it needs is in the project's `docs/` folder and in git: every task's commit ends with its version and task, such as `(v3 T2)`. Run `/vibe continue` and it resumes at the first task that is not done.

## What your project gets

```
docs/
  human/              for you: short, plain words
    README.md         what it does today, then the list of versions
    v1.md             one page per version: what changed
    flows.html        how the code runs, drawn from the code map. Open it in a browser
  agent/              for the agent: exact detail
    behavior.md       what the system does today: one line per rule, with its test
    tree.md           how each entry point decides, path by path, drawn from the code, as Mermaid graphs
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

Versions run `v1`, `v2`, `v3`. Start with `docs/human/README.md`: it says what the project does today and lists every version. To see how the code runs, open `docs/human/flows.html`: pick a route, a program or an app function, and it shows the parts it passes through in order, such as `backend → domain` and `inbound → note → store → outbound`, and any step can be opened to its functions, with what each takes and gives.

**Living docs are the truth; versions are history.** `behavior.md`, `tree.md`, `architecture.md` and the memory graph are edited in place, so they always describe the system as it is now. The version pages only record what changed. The spec and tasks are working paper: when a version closes, what lasts is folded into the living docs and the folder is deleted, so no agent can read an old spec as if it were current. Git keeps it.

**The memory is a graph of small notes.** Each note in `docs/agent/memory/` holds one thing the code cannot show, and its folder says what kind of thing: a decision and why, a convention, a trap and the way round it, or a fact about the world around the code. Each says where it came from (your answer, a command and what it printed, a reviewer's finding) and which parts of the project it is about, and links to the notes it explains. `docs/agent/memory.md` holds no facts, only routes: every note, by kind, with what it is about. Every agent reads it first, opens the notes about the parts it is touching, and says in its report which ones changed what it did.

```
## Decisions
- [money-in-cents](memory/decisions/money-in-cents.md) — amounts are whole cents everywhere · about: src/domain, src/adapters/http
## Traps
- [git-crlf-warning](memory/traps/git-crlf-warning.md) — the LF/CRLF warning is harmless here · about: everywhere
```

A note, `memory/decisions/money-in-cents.md`, looks like this:

```
---
name: money-in-cents
description: amounts are whole cents everywhere, never floats
about: src/domain, src/adapters/http
source: user, v3 question 2
---
Amounts are whole cents in the domain, the database and the API.
Why: a refund came out a cent wrong with floats (v2 T3, test_refund_rounding).
Look again when: a currency without cents is added.
Links: because [[float-rounding-trap]]
```

It follows the memory chapter of *Designing AI Agents*. A note is a hint: your word outranks it, and so does the code. Agents only propose what they learned. The planner that closes a version admits a note only with its proof, updates a note rather than adding a second, and when a decision changes it writes a new note and moves the old one to `superseded/`, so the reason for the change is kept. A note that became false is deleted. Open `docs/agent` in a viewer that follows `[[links]]`, such as Obsidian, to see the graph.

The code map looks like this. Each block starts where something is called from outside and follows every call until it ends. Every function's inputs and output are listed once, at the end:

```
post_order  [shop/adapters/http.py]
  place_order  [shop/domain/checkout.py]
    order_total  [shop/domain/pricing.py]
      line_total  [shop/domain/pricing.py]
    OrderStore.save  [shop/domain/checkout.py]
  read_lines  [shop/adapters/http.py]

## Functions

post_order(store: OrderStore, body: dict) -> dict  [shop/adapters/http.py]
place_order(store: OrderStore, customer: str, lines: list[tuple[Decimal, int]], percent_off: int) -> int  [shop/domain/checkout.py]
```

## What is in the box

Four agents, each pinned to its own model and its own level of thinking, whatever your session is on:

| Agent | Model | Thinking | Job |
|---|---|---|---|
| `tiger-planner` | Opus, and Sonnet to write the plan and close | xhigh | reads the project, draws the decision tree, finds the questions, offers the ideas, writes the spec, the tasks and the docs |
| `tiger-engineer` | Haiku | xhigh | builds the fast version and shows it, then writes the code, one task at a time, with the building skills loaded |
| `tiger-simplifier` | Haiku | xhigh | makes finished code easy to read, smaller and faster without changing what it does, in a fresh context |
| `tiger-reviewer` | Sonnet | xhigh | checks finished work it did not write, in a fresh context, and proves every finding |

To change one, edit two lines at the top of its file in `agents/`:

```yaml
model: sonnet     # haiku, sonnet or opus
effort: high      # low, medium, high, xhigh or max
```

A bigger model and more thinking find more and take longer. The planner gets the most where it thinks, because that is where the ideas come from: what to build, what to ask, what to offer, and how big it should be. A mistake there runs through every task. Writing the spec and closing the version only write down what was decided, so `/vibe` runs those two jobs on Sonnet, at about a third of the price. The reviewer proves its findings with commands, and in our runs Sonnet caught the same planted bug and extras as Opus at a third of the cost. The engineer needs the least, because it builds from a spec that already fixes the types and the signatures. The simplifier runs on Haiku: on planted bloat it cut all seven pieces that Sonnet cut, its shorter tests caught the same broken code, and it cost a quarter as much.

Tasks that share no file are built at the same time, each engineer in its own git worktree.

The skills are how a principal engineer works, in any language:

| Skill | What it decides |
|---|---|
| `vibe` | the entry point: classifies the request and conducts the agents in a fixed order |
| `manual` | the other entry point: the same skills and order as `vibe`, with you at the center. Every stage is explained and waits for your say, and the code is written one small piece at a time, each piece explained line by line before it is written
| `tiger-planning` | the plan: reading the project, the spec, the tasks, and docs that stay true |
| `tiger-memory` | the memory layer: what survives a version and what outranks what, the graph of notes with their sources and links, reading it, admitting a lesson at close, superseding and forgetting |
| `tiger-decision-tree` | finding every case before anything is built, and drawing it as a tree you can inspect. An open leaf is a question to you. And drawing the code as it is: a tree for every function that decides something, with every hidden branch, assembled into Mermaid graphs of the whole app: the big picture first, then each entry point and function. Two versions: `docs/agent/tree.md`, exact, and `docs/human/tree.md`, in plain words so a developer can see how the system decides. Each leaf names its test, `no test`, or the logic bug it shows: a missing check, a race, two answers for one case |
| `tiger-grill` | asking you until the request is exact, one question at a time. A playbook of rounds for building anything: why and for whom, what the first version does, rules and cases, data, the outside world, qualities and limits, running it, done, and what else to ask for each kind of system. `/vibe grill me on ...` starts it |
| `tiger-system-design` | designing a system: the real goal and the quality that wins, a sketch, at least two options with doing nothing among them, and a recorded decision with its trigger. It starts from one deployable in modules, one Postgres, plain calls, containers and one region, and moves off them only on a measured trigger |
| `tiger-code-quality` | how the lines read: think first, reuse, plain steps, small functions, named types, plain names, no comments, nothing left behind |
| `tiger-design-principles` | the shape of the code: one reason to change, one home for every rule, low coupling, small interfaces, no surprises |
| `tiger-refactoring` | changing existing code safely: one named move per smell, tests green throughout |
| `tiger-simplify` | making working code easy to read, smaller and faster without changing what it does: what to cut, how to make the rest plain with nothing hidden, the wasted work to take out, tests first and alone, then one move at a time, lines and time measured before and after |
| `tiger-hexagonal` | where code lives: business rules in the middle, I/O at the edge, every file in its layer's folder; a project that is not is moved into the shape first |
| `tiger-verification` | proof: test first, one test row per case, lint and type checks every time, few and fast tests, Playwright for screens |
| `tiger-performance` | performance first: know the size, the right data structure and the fewest round trips from the first line |
| `tiger-logging` | the log and the audit trail, so anything can be traced afterwards: one trace id from the request to every line, record, call and job and back to the user's error, an error line that rebuilds the case, and a record of who did what to which thing for every change and refused attempt, written in the same transaction and never edited. Never a secret |
| `tiger-security` | security in one skill. Build: the walls each program gets from what it exposes, to OWASP ASVS 5.0 level 2, from sign-in on every route, rate limits, headers and Postgres row-level security to hardened containers and least-privilege cloud. Hack: an insider's attack that reads every line of code and infrastructure first, follows each input to where it is used, and proves each hole with a real request, in every category of the OWASP testing guide, chaining small holes into big ones. Patch: each hole fixed test-first at its cause, everywhere it is, until an attack round finds nothing |
| `tiger-configuration` | settings outside the code, read once, checked at startup, no secrets in the repository |
| `tiger-terraform` | infrastructure on any cloud: Terraform, the network, secrets, Kubernetes with Argo CD, newest versions first, plain enough to inspect, verified by a reviewed plan |
| `tiger-fullstack` | a Rust backend under `/api/v1` and one Flutter app for web, phone and desktop where every function is Rust: one error body, shared request and response types, Docker images, one compose file, public pages for Google |
| `tiger-code-map` | the generated text map of the code, and how to read it |
| `tiger-review` | a review made of proof: runs, checks and quoted rules |
| `ste80-humanizer` | not ours: installed from [Dodaios/ste80-humanizer](https://github.com/Dodaios/ste80-humanizer) (MIT). The words people read, such as the human docs, the human graphs and `/manual`'s explanations, are written 80% of the way to ASD-STE100 Simplified Technical English: one idea per sentence, short sentences, active voice, plain words, one term per thing, with the AI tells taken out |

## Check this repo

```bash
claude plugin validate .
```
