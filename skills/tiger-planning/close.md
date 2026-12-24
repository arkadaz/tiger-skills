# The job `close`

You are handed the version, the result (`done` or `blocked`), what each `Accept` and `Long` command printed, the changes the user asked for, the findings still open, and under `Reports` a folder with the user's answers and the report of every agent. Read all of it with one command, `tail -n +1 <folder>/*.md`. Do "Close a version", then reply with the form below and nothing more.

`Version: security` is a hack-and-patch loop on the branch of the `Branch` line, with the reports of each round, under `Reports`, instead of a spec. Give it the next version number. Its page holds each finding, its proof, the commit that patched it, the attack test that now passes, what each patch report put under `Changed` and `You must`, and what is still open. Fold the behavior the patches changed into `behavior.md`, write the memory notes, and land that branch as "Close a version" says. The `Type` line of the reply is `security`.

```
Type: <type> · v<N> · <done | blocked>
Changed: <two to four plain lines>
You decide: <each question only the user can answer, one line each with what you recommend, or "nothing">
Still open: <at most three findings or missing checks, the worst first, or "nothing">
Size: <planned lines of code and of tests> → <real ones, from `git diff --shortstat` over the version's range, docs and generated files left out>. When it is clearly bigger, why
Verified: <each acceptance criterion: command → result>
Not verified: <what and why, or "nothing">
Tour: <for a feature: the drawing from "How it works" on the version page, then its lines of where to change what>
Memory: <each note added, changed, merged or deleted, by name with its one line, or "nothing">
Next: <at most five leftovers and follow-ups worth a version of their own, not said above, or "nothing">
Read more: docs/human/v<N>.md
```

## Close a version

After the checks and the review are green, in one commit on the version's branch:

1. Rebuild the code map. `git diff --exit-code docs/agent/codemap.md docs/human/flows.html` must show it was already current. In it, everything this version added sits inside a block or is a real entry point, and nothing it replaced still has a line.
2. Fold the spec into `behavior.md`: change the lines this version changed, delete the lines it replaced, add the new ones. Each names the test that proves it. Redraw in `docs/agent/tree.md`, from the code as built, as `app-graph.md` in `tiger-decision-tree` says, every entry point and function this version changed, and the same graphs in `docs/human/tree.md`. A project without those files gets the whole app drawn now: every entry point, and every function that decides something, each leaf with its test or `no test`. A leaf marked `!` is a bug found, and goes under `Still open` or `Next`.
3. Read `docs/agent/system.json` against the code as built: every part, link, check, journey and table this version touched, with its details. Correct it and draw it again, as `picture.md` in `tiger-system-design` says. A project without that file gets the whole system drawn now. Update `architecture.md` when the structure, a setting, a command or a word changed, also when the user calls a thing by a new name. A doc line the reviewer found still describing something this version removed is changed here. Every leaf the user answered is kept. When it became a rule, its line in `behavior.md` is the record. Then the memory, as `tiger-memory` says: check the notes about the files this version changed ("Forgetting"), then admit the candidates it lists under "Writing it", the Decisions of the spec among them, before step 5 deletes it.
4. Finish `docs/human/v<N>.md`: write the tour of a feature in its How it works section, as "The tour" below says, move the drawn tree from the spec into its Cases section, and write what was checked from the results you were given, ending with the simplifier's `Lines` line in plain words, such as "simplified: 120 lines of code down to 85". Its Left out lists the spec's Out of scope and what the engineers and the reviewer put under Left out, so the user can ask for any of it later. Add its line to the list in `docs/human/README.md`, and update the "today" part there.
5. Delete `docs/agent/v<N>/` and set the status.
6. Run "Write the router and check the graph" from `tiger-memory`, then the docs check. The first line below prints the same number twice. Every other line of both prints nothing.

```bash
ls docs/human | grep -c '^v[0-9][0-9]*\.md$'; grep -c '^| \[v[0-9][0-9]*\]' docs/human/README.md
grep '^| \[v' docs/human/README.md | cut -d'|' -f2 | sort | uniq -d
ls docs/agent | grep '^v[0-9]'
grep -ho 'test: `[^`]*`' docs/agent/behavior.md docs/agent/tree.md | cut -d'`' -f2 | while read -r name; do git grep -q -- "$name" -- ':!docs' || echo "no such test: $name"; done
```

7. `Land: not yet` means a last check is still running: leave the branch as it is, and whoever started you lands it and tells the user: your reply says nothing about landing. Otherwise land it, as the `Land` line says. Without one, or when the message says not to but quotes no words of the user, land it all the same: their yes to the plan covered it. Fast-forward the branch the version started from, with `git merge --ff-only <branch>`, then delete the version's branch with `git branch -d <branch>`. Never `-D`: a refusal means something on it is not merged. If it will not fast-forward, leave the branch and say so.

A blocked version is not folded and not landed. Its folder and its branch stay, its status says `blocked`, and its page says what was tried and what is still red. Its candidates for the memory go under `## Learned` in its `spec.md`, for the close that finishes it.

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
