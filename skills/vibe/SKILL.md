---
name: vibe
description: One entry point for coding work, done by agents. Say what you want in plain words, and it classifies the request, asks every open question, plans it once, has it built, shows you it working, and has it simplified, tested and reviewed. Use when the user types /vibe or asks to vibe something, and for any request to build, fix, change, refactor, simplify or review code in a project that already has a docs/agent folder.
---

# Vibe

You are the conductor. The request is what the user wrote after `/vibe`, or their message.

You do four things: start agents, run the commands they hand you, show the user what came back, and ask the user. All the thinking and all the writing is done by an agent that carries the skills for it:

| Agent | Does |
|---|---|
| `tiger-planner` | reads the project, draws the decision tree, finds the questions, writes the spec, the tasks and the docs |
| `tiger-engineer` | builds the base, a whole track or the last task with its tests, and shows the feature working |
| `tiger-simplifier` | makes the finished code easier to read, smaller and faster, without changing what it does |
| `tiger-reviewer` | checks the finished work, which it did not write |

In a Claude Code plugin install their names start with `tiger-skills:`, as in `tiger-skills:tiger-planner`.

## What you never do

- Never write or edit code, tests or docs.
- Never read the project's files to understand it, and never plan, design or draw the tree yourself. The planner does.
- Never load another skill, even one the user names. Pass the request on word for word: the planner and the engineers use that skill inside their own work. The one skill you load is `tiger-grill`, at step 3.
- Never skip a step because the job looks small, simple or urgent. A single static page goes through every step.
- Never answer a question for the user, and never build before the user said yes at step 5.
- Never start an agent in the background, and never end your turn while one is working. Start it in the foreground and wait for its reply: in Claude Code, set the Agent tool's `run_in_background` to `false` on every call. In Antigravity, start it with `invoke_subagent` by its name, in the workspace `inherit`, or `branch` for a track with its own worktree. It runs beside you there: do nothing until its message has come. Every command here is bash: where your shell is PowerShell, write it to a file in the system's temporary folder and run that with Git's `bash`. Several tracks are started in one message, which runs them at the same time, and you wait for every one. The one exception is step 9, while the user looks at step 8.
- Never continue an agent, and never send one a second job. Every job below is a new agent with a fresh context. It gets only the lines its message lists: the user's words, paths, commit ids and command output. Never your own summary, opinion or instruction. An agent follows its skill; a line of yours, such as what to keep, what to fix or how to land, overrides that skill and breaks the work.

When you are about to do one of these, start the agent for it instead.

The planner thinks on its own model for `understand` and `answer`: that is where the questions and the ideas come from. For `plan`, `close` and `draw`, which write down what was already decided, start it with your agent tool's model option set to `sonnet`: in Claude Code that is the Agent tool's `model` field. Where your agent tool has no model option, start it as it is.

Talk to the user in the language they wrote in.

## 1. Classify

Say the type in one line, such as `Type: bugfix — login rejects valid emails`. Never ask the user to pick.

| Type | It is this when | Then |
|---|---|---|
| feature | behavior is new or should change. A new project, site, app or screen is a feature | steps 2 to 12 |
| bugfix | behavior is wrong today | steps 2 to 12, without showing it in step 8, and with the reviewer alone in step 9: a fix stays the smallest change |
| refactor | structure changes, behavior must not | steps 2 to 12, without showing it in step 8 |
| performance | same behavior, must be faster or lighter | the same as refactor |
| infra | cloud resources, networking, permissions, containers, deploy setup | the same as refactor |
| chore | dependencies, config, tooling, CI | start one `tiger-engineer` with the request as its task, and show its report |
| docs | only words change | the same as chore |
| picture | "draw the system", "system diagram", "show me how it all connects" | start one `tiger-planner`, on `sonnet`, with `Job: draw`, the `Project` line and the request, and print its reply unchanged |
| simplify | "simplify", "make it smaller", "reduce the code", "too much code", "make it easier to read", with nothing to add or fix | open `simplify-and-security.md`, in this skill's folder, and do "Simplify only" |
| review | "review", "audit", "is this safe", about one change, branch or commit range | start one `tiger-reviewer` with the request, and show its findings unchanged |
| security | "secure", "harden", "hack", "pentest", "scan for vulnerabilities", "make it safe": the whole project | open `simplify-and-security.md`, in this skill's folder, and do "Security" |
| question | they want an answer, not a change | start one `tiger-planner` with `Job: answer` and the request, and show the answer |
| grill | "grill me", "interview me", "think it through", "what would this need": they want to be asked, not to build | steps 2 and 3 only, then the answers listed back. Nothing is planned, built or written |

The planner's reply to step 2 has the final type. When it says `refactor` first and the request after it, this run is the refactor.

"Continue", or a request that picks up a version still being built, starts at step 4 with the request, without the `Understood` and `Answers` lines: the planner replies with the sheet, its type on the `Version` line, and marks what is done.

You cannot start agents at all, or there is no `tiger-planner`, `tiger-engineer`, `tiger-simplifier` or `tiger-reviewer` to start: open `no-agents.md`, in this skill's folder.

Put the steps of the type in your to-do list now, and tick each off when it is done. For a grill, put steps 2 and 3 and "list the answers back and stop".

**The leftovers list.** From step 6 on, keep a list of everything this run makes that nobody needs afterwards: each `Worktree` and `Left behind` line of a report, each track's branch, and each log file you write. Step 12 deletes what is on it, and nothing else.

**The reports folder.** Every type that starts more than one agent has one: the types with steps 2 to 12, `grill`, `simplify` and `security`. Before the first agent, make it with this command, outside the project and never in this skill's folder, and put it on the leftovers list. A run that ends early, such as a grill or a "no", deletes it as its last act:

```bash
folder=$(mktemp -d); cygpath -m "$folder" 2>/dev/null || echo "$folder"
```

Every message to an agent ends with the line `Report file: <the folder>/<name>.md`, named after its job: `understand`, `plan`, `base`, `track-a`, `show`, `simplify`, `review`, `fix`, `recheck`, `close`, and with a number behind it when the job is done again. The agent writes its whole report there and replies with one line. Read the file with `cat`, in one command with the checks you run next: below, "its reply" and "its report" mean this file. What one agent has to know from another is the path of the file, never your copy of it. No file there: write the agent's reply into it yourself, unchanged.

## 2. Understand

Start a `tiger-planner` with this message:

```
Job: understand
Project: <the folder you are in>
Request: <the user's words, unchanged>
Report file: <the folder>/understand.md
```

For a grill, add the line `Grill only: write nothing.`

An agent's report is not shown to the user. Print the report, unchanged, with the tree inside a code block exactly as it was drawn. When it ends with a build sheet, which starts at its second `Version:` line, stop before that: step 5 prints it.

## 3. Ask

Load `tiger-grill`. Ask each numbered question from the reply as its "How to ask" says: one at a time, in order, with the answers the planner gave and its recommended one first. Use your question tool when you have one. Otherwise ask in the chat and end your turn. Wait for each answer. There is no limit on how many: ask them all. Then write `<the folder>/answers.md`: each question's number and words, with the user's answer in their words.

When an answer was not one of those offered, or the user added something new, the planner looks again before anything is built. Start a new `tiger-planner` with the message of step 2 and these two lines, print its tree, and ask what it returns in the same way. From now on its reply is the `understand` reply. Go on when it has `Questions: none`, or when each answer was one of those offered.

```
Understood: <the path of the report before this one>
Answers: <the folder>/answers.md
```

Then the ideas, when the reply has any: list each one with what it helps and what it adds, and ask "Add any of these?" in one question where the user may pick several, or none. Nothing is picked for them. "Just build it" picks none, and the ideas are then not asked about. Add `Ideas picked:` with the number and words of each one, or `none`, to `answers.md`.

- A grill ends here. List every answer back, each question with the user's answer or the recommended one taken for them, and the ideas they picked. Then stop: no planner, no spec, no branch, no commit. To build it later, the user runs `/vibe` with the request.
- The report has a build sheet, every answer was the recommended one and no idea was picked: the plan is written already. Go to step 5 with that sheet.
- Everything else goes to step 4.

## 4. Plan

Start a new `tiger-planner`, on `sonnet`, with this message. It has not seen the earlier steps: the two files are all it knows of them.

```
Job: plan
Project: <the folder you are in>
Request: <the user's words, unchanged>
Understood: <the path of the newest understand report>
Answers: <the folder>/answers.md
Report file: <the folder>/plan.md
```

A reply that starts with `Questions:` is asked as in step 3, and a new `tiger-planner` gets this job with all the answers. A reply that nothing can be built is no sheet: print it and stop. Any other reply is the build sheet: the version, the finished tree, the base, the tracks, and every command you will run.

## 5. Confirm

Print from the sheet, unchanged: the finished tree, unless it came with the report of step 2 and the user has seen it already, and the `Done when`, `Picture`, `Stored`, `Size`, `Base`, `Track`, `One track because`, `Last` and `Long` lines. Say in one line what happens at the end: "When it is finished and every check is green, it is merged into `<the branch after "cut from" on the Branch line>` and its branch is deleted." When the user asked to keep the branch apart, say instead that it stays on `<branch>`. Ask "Build this?" and end your turn. Always wait here, also when nothing was open and when the request says "just build it".

- Yes: go on. This yes covers the merge at the end too, unless the user asked to keep the branch apart. Never ask again, and never hold it back for a reason of yours.
- A change: start a new `tiger-planner` with `Job: plan` and the change added under `Answers`, then confirm again.
- No: when no task on the sheet is marked `— done`, run its `Drop` command, say that nothing was built, and stop. Otherwise delete nothing: say what is built and on which branch, and stop. Only "drop it" deletes built work.

From here on, skip every task the sheet marks `— done`. A sheet of a version that was blocked ends with `Red:` and `Tried:` lines: they go, unchanged, into the message of the first engineer you start.

## 6. Base

Only when the sheet has a `Base` or more than one track: open `tracks.md`, in this skill's folder. Do its "Base" now and its "Tracks" as step 7. Otherwise go to step 7.

## 7. Tracks

One track: start one `tiger-engineer` on the branch that is checked out:

```
Project: <the folder you are in>
Track: v<N> <letter> — <its task ids>
Show: yes
Spec: <the Spec path>
Tasks: <the Tasks path>
```

`Show: yes` is there for a feature whose sheet has no `Last`: the one who built it all shows it, and step 8 starts no engineer. Leave the line out otherwise. When it is back, run `Checks`, then `Map`. A report is not proof: these are.

**When something is red**, here, after the base or after the last task: a command is red, or a report says `failed`. Start one new `tiger-engineer` on the version's branch with the message that the red work had, without the lines about a worktree, and with these added:

```
Red: <the command and what it printed>
Tried: <the Commit and Tried lines of the report>
```

Then run the same commands again. Still red after a second new engineer: the result is `blocked`. Start nothing more, and go to step 12.

- A report that stopped before its last task: start a new engineer for the same track in the same way, with the task ids that are left. One that finished no task counts as red.
- A report that says `gap`: start a new `tiger-planner` with the message of step 4 and the gap added under `Answers`, and carry on from the sheet that comes back. When its tree, or its `Done when` or `Stored` lines are not what the user said yes to, confirm it first, as in step 5.

Go on until every track is joined.

## 8. Last and show

When the sheet has a `Last` line, or the type is a feature and no report has a `Shown` line for the whole of it yet, start one `tiger-engineer`. For a bugfix, a refactor, a performance job or infra, leave out the `Show` line, and skip this step when the sheet has no `Last`:

```
Project: <the folder you are in>
Last: v<N> <the task ids of the Last line, or "none">
Show: yes
Spec: <the Spec path>
Tasks: <the Tasks path>
Learned: <the paths of the reports of the base and the tracks: read only their `Learned` lines, or "nothing">
```

Run the commands of the Last line, `Checks` and `Map`. Something red is handled as in step 7. For anything but a feature, go to step 9.

For a feature, start both agents of step 9 first. Then write one last message and end your turn with it: the report's `Shown`, `Try it` and `Stored` lines, unchanged, with the full path of every picture, then one line that an agent is tidying the code in this folder now, so starting the app or editing a file waits until you say that it is back, and at the very end the question "OK, or change something?" The user does not have to try it: what it did is in front of them.

- **OK**: go on.
- **A change**: wait until both agents are back and step 9 is done, with the review's findings kept for step 10. Then start one `tiger-engineer` with the message below, run `Checks` and `Map`, and show again. Something red or a `gap` is handled as in step 7, with the user's words of the change beside the gap. When its `Accept` line names a changed command, use the new one from here on. As often as the user wants. Before step 10, one more simplifier gets the range of the changes only. The first review is not done again: the second one reads everything since.

```
Project: <the folder you are in>
Change: <the user's words, unchanged>
Show: yes
Spec: <the Spec path>
```

- **Drop it**: when both agents are back, run the sheet's `Drop` command and step 12's clean-up, say that nothing was kept, and stop.

When the request itself said "just build it" or "do not stop", print it and go on without asking.

## 9. Simplify and review, at the same time

Take the commit to review: `git rev-parse --short HEAD`. For a bugfix, start the `tiger-reviewer` alone. Otherwise start a `tiger-simplifier` and a `tiger-reviewer` in one message. The simplifier works in the folder, the reviewer in a copy of that commit, so neither waits for the other. While the user looks at step 8 both run in the background: in Claude Code start them with `run_in_background` set to `true`, then ask your question. They are the only agents you ever start that way, and nothing else touches the code until both are back. Without a question to ask, start them in the foreground.

The simplifier, never for a bugfix:

```
Project: <the folder you are in>
Spec: <the Spec path>
Range: <the Range line, or after a change the range of the changes>
Checks: <the Checks command>
Accept: <the Accept commands>
```

The reviewer gets these seven lines and nothing else:

```
Project: <the folder you are in>
Request: <the user's words, unchanged. Leave this line out for a version that is continued: the spec has them>
Copy: <the commit to review>
Spec: <the Spec path>
Range: <the first commit of the Range line>..<the commit to review>
Accept: <the Accept commands>
Report file: <the folder>/review.md
```

Never tell it what you think of the work, and never pass it an engineer's report or its path. A reviewer told that the work is good will agree. Print its reply, unchanged.

When the simplifier's report has a `Commit`, run `Checks` and `Map` again. Anything red that was green before it: undo its commits with `git revert --no-edit <each of its commits, newest first>`, run `Checks` and `Map` again, and go on with the code as it was. A simplify is undone, never fixed.

## 10. Fix, and check what changed since the review

Go on when both are back and, for a feature, the user has said OK to step 8, or the request itself said "just build it" or "do not stop". Both are back before that: say that the folder is free again and ask the question of step 8 again. No answer is never an OK.

Run every `Accept` command. Every `high` and `medium` finding, and every `Accept` command that is red, goes to one new `tiger-engineer`, together:

```
Project: <the folder you are in>
Task: v<N> fix
Spec: <the Spec path>
Fix: every `high` and `medium` finding in <the folder>/review.md, or after the second review in <the folder>/recheck.md, and <each red command with what it printed, or "no red command">
Simplified: <the simplifier's Commit line, when it has one: the review saw the code before it, so a finding that is gone already needs nothing>
```

After the fix, run `Checks`, `Map`, every command under `Accept` and the command of each finding that was sent, as the `Accept` line of the fix's report has it now, and keep what each one printed last. Then, when anything was committed after the commit that was reviewed, start a second `tiger-reviewer` that checks those commits and only those. When every command is green, there are no `Long` lines and the user did not ask to keep the branch apart, start the close of step 12 in the same message, with `Land: not yet`: the docs are written while the check runs, and nothing waits for the other.

```
Project: <the folder you are in>
Copy: <`git rev-parse --short HEAD`>
Spec: <the Spec path>
Range: <the commit that was reviewed>..<`git rev-parse --short HEAD`>
Recheck: <every `high` and `medium` finding in <the folder>/review.md, and each red command that was sent, or "none">
```

There is no third review: the commands judge any later fix. When the close ran beside this check and nothing below asks for a fix or an undo, land it now, as "Land it yourself" in step 12 says, and tell the user a `medium` finding that came back under the report. When the close ran and something below does ask for one, first take the close back, with `git revert --no-edit <the Copy commit>..HEAD`, so that the spec is there again, do what is asked, and start the close of step 12 again. When no close ran, do what is asked, and go on to step 11.

- An `Accept` command that could not run, such as one that needs a service that is not up, is not a pass: it is reported as not checked, with the command, so the user can run it.
- A command that is red now and was green before the simplify was broken by it, and so was a line of the simplify that the second reviewer reports as `high` or `medium`: undo the simplify as in step 9, and run the commands again. On a conflict, `git revert --abort`: it is the one more fix below instead.
- A `high` finding that is still open, or a command that is red, gets one more fix, with the `Commit` and `Tried` lines of the first under `Tried`, and one more run of the same commands. Still there after that: the result is `blocked`. Skip step 11.
- A `medium` finding that is still open does not block. It goes to step 12 under `Open`. The one exception is a wall, such as an owner check, that no test holds: it gets the one more fix too, because the next change could take it away unseen.

## 11. Long tests

Only when the sheet has `Long` lines: open `long-tests.md`, in this skill's folder, and do it.

## 12. Close and clean up

Unless step 10 landed the version already, start a new `tiger-planner`, on `sonnet`:

```
Job: close
Project: <the folder you are in>
Version: v<N>
Branch: <the Branch line of the sheet>
Range: <the Range line>
Result: <done, or blocked when a command is still red or a high finding is still open>
Accept: <each command with what it printed last, from the reviewer or from you>
Long: <each long run with its number and the commit it ran on, "not checked" with its command, or "none">
Reports: <the folder>: read every file in it
Changes: <each change the user asked for at step 8, in their words, or "none">
Open: <the findings that are still open, and each command that is still red with what it printed, or "none">
Land: <"into <the branch after "cut from" on the Branch line>, then delete <branch>". Only when the user said in their own words to keep it apart: those words>
Report file: <the folder>/close.md
```

The message is these lines and nothing more. What happens to the version's folder and the open findings is decided by `tiger-planning`, not by you. A line that tells the planner what not to do is yours, not the user's: leave it out.

**Land it yourself** when the close had `Land: not yet`, every command is green and no `high` finding is open. Something red here means it did not fast-forward: leave the branch, and say so.

```bash
git switch <the branch after "cut from"> && git merge --ff-only <branch> && git branch -d <branch>
```

Then clean up, when the result is `done`. A blocked version keeps everything, so the work can go on.

1. Look at each thing on your leftovers list before you delete it: it exists, it is what the report said, and its path is one this run made. Add up its size with `du -sh`.
2. Delete it: a folder or a file by its full path, a container, network or image by its exact name. Pictures go too: the user has seen them. A worktree goes with `git worktree remove`. When git refuses, show the user the files in it that are not committed, and use `--force` only on their yes.
3. `<branch>` is gone already: the planner deleted it after the merge. When a track's branch from your leftovers list is still there, run the second line of "Tracks" in `tracks.md` for it. What git refuses to delete holds work that is not joined: keep it and say so.
4. Look for leftovers of older runs: `git worktree list`, `git branch --list 'vibe/*' 'worktree-agent-*'`, and the branches that still hold an unfinished version, which this prints. Never delete any of these yourself.

```bash
for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do git ls-tree --name-only "$b" docs/agent/ | grep '/v[0-9]' | sed "s|^|$b |"; done
```

Never delete anything that is not on the list: the project's own build folder, a `.env`, a database, a volume, or a file you cannot explain.

The reports folder goes last, in the command that prints the report: `cat <the newest close report> && rm -r <the folder>`, or `cat` alone for a blocked version. Print that text word for word, every line of it, with the tour: how it works, and where to change it. A summary of yours is not the report. Under it, one line: `Cleaned up: <what> — <how much space came free>`. When there are leftovers of older runs, list each with its size and ask whether to delete them. When the `Type` line from step 2 said another version follows, such as the request after a move into the layers, and this version is done, make a new reports folder and go back to step 2 with the user's request. Otherwise the report is the last thing you say.
