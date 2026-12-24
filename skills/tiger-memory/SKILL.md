---
name: tiger-memory
description: The project's memory - a graph of small notes in docs/agent/memory/, one fact each with its source, filed as decisions, conventions, traps and facts, with docs/agent/memory.md as the router a program writes. How an agent finds the notes for the files it touches, how a lesson is admitted at close, how a changed decision replaces the old one, and when a note is forgotten. Use when planning or closing a version, and when reading or writing project memory.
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
  memory.md                 the router: every note by kind, with what it is about, and the
                            command that prints what the memory knows about given files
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
- `description` is one line of at most 120 characters that says the fact itself. Most agents see only this line, so it alone must be enough to do the right thing.
- `about` is the paths it concerns, from the root of the project, with a comma between them: folders or files that exist, or `everywhere`. The command that finds notes matches on it, so a note with a wrong path is never found. Name the file when the fact is about one file: those notes are printed whole, and a note about a folder is one line. `everywhere` is only for what bears on every task.
- `source` is who said or showed it, and where: `user, v3 question 2`, `v2 T1, pytest test_refund_rounding`, `reviewer, v4`, `src/money.rs:40`. No source, no note. A source that starts with `user` makes it the user's note: see "Who may change a note".
- The body is a few lines, about 100 words at most: the fact, then `Why:`, the reason or the mechanism behind it. How it was found out, run by run, stays in git. A trap says what to do instead. A decision has `Turned down:`, the other option and why it lost, when there was one, so nobody offers it again. It ends with `Look again when:`, as any other note may: the version, number or event after which it may no longer hold.
- `Links:` points to other notes with `[[name]]`, each with its reason: `because`, this holds because of that one; `replaces`; or `see`, whoever acts on this one must know that one too. The links are what make it a graph: whoever is given this note whole is given one line of each note it links to. A note about a folder comes as one line, without its links. So link what would be a mistake to miss, and nothing else. Any viewer that follows `[[name]]` links, such as Obsidian, draws it.

## The router

`docs/agent/memory.md` holds no facts, only routes, and a program writes it from the notes, as "Write the router and check the graph" below says. Nobody edits it by hand, so it can never say something else than the notes. It has one section for each kind but superseded, since the note that replaced one links to it, and one line for each note:

```
## Decisions

- [[money-in-cents]] · domain, http
```

The text above the first heading comes from `templates/memory.md`. It tells every agent how to use the memory, and holds the command that prints what the memory knows about given files.

## Reading it

Every agent, at the start of its job:

1. Run the command at the top of `docs/agent/memory.md` with the files your job touches. It prints, in one go, the notes about those files whole, and one line for each other note that holds there: about a folder they are in, about `everywhere`, or linked from a note it printed. An older project whose router has no command: open the notes whose lines name those files.
2. You do not know the files yet, as when planning: read the names in the router, and search the notes by word.
3. Open the notes that bear on your job, all in one go. A line is enough when it says all you need.
4. A note is a hint. Check it against the code before you build on it. When they disagree, the code wins: say so under `Learned`.
5. A note in `superseded/` is read only to learn why something changed. It never decides anything.

## Writing it

Only the step that closes a version writes the graph, once the version is done: the close planner in `/vibe`, or the Record stage in `/manual`. So does the planner that maps a project the first time, with what it had to find out the hard way. A note is never written by the agent that found it, and never during a version.

The candidates are:

- each `Learned` line in the engineers', the simplifier's and the reviewers' reports, and each note an agent reported wrong. A version built over more than one session has the earlier ones in its commits: `git log --format=%b <Range> | grep '^Learned:'`;
- each `high` or `medium` finding of a reviewer that the next version could easily make again;
- each line under Decisions in the spec, with the option that was turned down;
- each answer of the user, and each change they asked for after seeing it, that a test cannot prove, such as a look, a name, a choice of tool or a trade-off.

A rule a test proves goes to `behavior.md` instead.

For each candidate, first print the notes about that part, then ask: what would an agent that never read this do wrong? No answer, no note. Then do one of four:

| Do | When |
|---|---|
| nothing | the code, the tests, `behavior.md`, `architecture.md` or git already show it; it will not matter again; or nothing showed it but a guess |
| add a note | it is new, and its source showed it: the user's answer, a command and what it printed, a reviewer's finding, a `file:line`. Put it in the folder of its kind, and say under `Why:` what goes wrong without it |
| update a note | a current note already holds this fact. Change it, and its source, in place |
| supersede a decision | a decision changed. Write the new note with `replaces [[old]]` and why. Move the old note to `superseded/`, and add the line `Replaced by [[new]] in v<N>: <why>` to it. Point the links of other notes at the new one. It is kept, so the reason for the change is not lost |

- One fact per note. Two facts are two notes, linked.
- Link each new note to the notes it explains or depends on, and give each link its reason.
- A candidate that repeats a current note means the note did not work: somebody made the mistake although it was written down. Find out why. Its `about` misses the file, or its description does not say what to do: fix that. It was printed and ignored: put under `Next` that it should become a check.
- Two lessons that disagree each keep the condition they were seen under, in `about` or in the body, such as `with more than 10,000 rows`. Neither wins everywhere. When the conditions cannot be told apart, write neither: put the question under `Next` for the user.
- Most candidates end as nothing. A version that adds many notes is building memory debt, not learning.

### Who may change a note

- The user's notes, those whose source starts with `user`, are changed, superseded or deleted only by the user's word: a later answer, or a request. When the code or a run seems to contradict one, leave it, and put it under `Next` with what contradicts it. The user decides.
- Every other note is the agents': the close planner fixes, supersedes or deletes it from the evidence, as above.
- The user's word is kept as they gave it. When a note and the user disagree, the user's version is the note.

## Forgetting

At every close, print the notes about the files the version changed: the command at the top of the router, with `files="$(git -c core.quotePath=false diff --name-only <Range> | tr '\n' ' ')"`. Read each one against the code as built. That is where notes go wrong, so that is where they are checked.

- A note that became false is deleted: a trap whose cause is gone, a convention the code no longer follows, a fact that stopped being true. Git keeps it.
- A trap or a convention that a check holds now is deleted: a test, a linter rule or the architecture check fails on the mistake it warns about. Name that check first.
- More than seven notes about one file are too many to read. Merge the ones with the same cause or the same advice into one, with every source, and fix the links. The user's notes stay as they are. A file that still gathers traps is hard to work with: put it under `Next`.
- A note an agent reported wrong is fixed from the code, or deleted.
- A note whose `about` names a part that no longer exists, or whose `Look again when` has come, is checked against the code and fixed or deleted.
- Age alone never deletes a note, and neither does going unused. Only being false or replaced does.
- The user's notes are never forgotten by an agent: they go under `Next` instead, as "Who may change a note" says.
- A wrong note is worse than none.

## Write the router and check the graph

Run this last, each time a note was added, changed, moved or deleted. It writes `docs/agent/memory.md` whole, and prints one line for each thing that is wrong. When the graph is whole it prints nothing.

```bash
template='<the folder of this skill>/templates/memory.md'
(cd docs/agent && awk -v router=memory.md '
function last(path) { sub(/.*\//, "", path); return path }
function plain(path) { sub(/^\.\//, "", path); sub(/\/$/, "", path); return path }
NR == FNR { if (/^## /) routes = 1; if (!routes) print > router; next }
FNR == 1 { notes[++count] = FILENAME; head = 0 }
/^---$/ { head++; next }
head == 1 && match($0, /^(name|description|about|source): /) { field[FILENAME, substr($0, 1, RLENGTH - 2)] = substr($0, RLENGTH + 1); next }
/Replaced by \[\[/ { replaced[FILENAME] }
{ while (match($0, /\[\[[^]]*\]\]/)) { links[substr($0, RSTART + 2, RLENGTH - 4)] = FILENAME; $0 = substr($0, RSTART + RLENGTH) } }
END {
  for (i = 1; i <= count; i++) {
    path = notes[i]; split(path, part, "/"); kind = part[2]; name = part[3]; sub(/\.md$/, "", name)
    if (kind !~ /^(decisions|conventions|traps|facts|superseded)$/) print "not a kind: " path
    if (name in names) print "two notes with one name: " path
    if (field[path, "name"] != name) print "its name is not its file name: " path
    if (field[path, "description"] == "" || field[path, "about"] == "") print "no description or no about: " path
    if (field[path, "source"] == "") print "no source: " path
    if (kind == "superseded" && !(path in replaced)) print "superseded, but not by what: " path
    names[name]; if (kind == "superseded") continue
    n = split(field[path, "about"], about, /, */); for (j = 1; j <= n; j++) about[j] = plain(about[j])
    lines[kind] = lines[kind] "- [[" name "]] · " last(about[1]) (n > 1 ? ", " last(about[2]) : "") (n > 2 ? " +" n - 2 : "") "\n"
    for (j = 1; j <= n; j++) if (about[j] ~ /[ *`]/) print "not a path, so never found: " about[j] " in " path; else if (about[j] != "everywhere") print "path " about[j] " " path
  }
  for (name in links) if (!(name in names)) print "broken link: [[" name "]] in " links[name]
  n = split("Decisions Conventions Traps Facts", title, " ")
  for (i = 1; i <= n; i++) print "## " title[i] "\n\n" lines[tolower(title[i])] > router
}' "$template" $(find memory -name '*.md' 2>/dev/null | sort)) | while read -r what path note; do
  if [ "$what" != path ]; then echo "$what $path $note"; elif [ ! -e "$path" ] && ! git check-ignore -q "$path"; then echo "about a path that is gone: $path in $note"; fi
done
```

Fix what it prints in the notes, never in the router, and run it again. A path that is gone means the code moved or went, or an older note names a part in words: correct its `about`. Delete the note only when it is false, and never when its source starts with `user`.

## Loading it

So that every session starts from it, the project's `CLAUDE.md` has the line `@docs/agent/memory.md`, and its `AGENTS.md` has the line "Read docs/agent/memory.md before working here". Add each once.

## An old memory.md

A `docs/agent/memory.md` that holds facts instead of routes is from before: there are no notes in `docs/agent/memory/`. Whoever writes docs next moves it, before anything else: the planner in `/vibe`, or the session in `/manual`. Each of those lines becomes a note in the folder of its kind: a line under Decisions to `decisions/`, under Conventions to `conventions/`, under Traps to `traps/`, with the line's source as its source (or `memory.md, before v<N>` when it has none). Then the program writes `memory.md` as the router, in the same docs commit.

A router written by hand, with links such as `](memory/`, needs nothing moved: the program writes it again from the notes.
