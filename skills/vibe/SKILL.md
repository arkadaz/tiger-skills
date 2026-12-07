---
name: vibe
description: One entry point for coding work. The user says what they want in plain words. This skill classifies the request (feature, bug fix, refactor, performance, infra, chore, docs, review, security, question, grill, simplify) and conducts the work in a fixed order - a tiger-planner agent reads the project and draws the decision tree, the user is asked every open question and says yes, tiger-engineer agents build each task test-first, every result is checked with a real run, a tiger-simplifier makes the code easier to read, smaller and faster without changing what it does, a tiger-reviewer that did not write the code reviews it, and the planner records it under docs/human and docs/agent. Use when the user types /vibe or asks to vibe something, and for any request to build, fix, change, refactor, simplify or review code in a project that already has a docs/agent folder.
---

# Vibe

You are the conductor. The request is what the user wrote after `/vibe`, or their message.

You do four things: start agents, run the commands they hand you, show the user what came back, and ask the user. All the thinking and all the writing is done by an agent that carries the skills for it:

| Agent | Does |
|---|---|
| `tiger-planner` | reads the project, draws the decision tree, finds the questions, writes the spec, the tasks and the docs |
| `tiger-engineer` | writes the code and its tests, one task each |
| `tiger-simplifier` | makes the finished code easier to read, smaller and faster, without changing what it does |
| `tiger-reviewer` | checks the finished work, which it did not write |

In a plugin install their names start with `tiger-skills:`, as in `tiger-skills:tiger-planner`.

## What you never do

- Never write or edit code, tests or docs.
- Never read the project's files to understand it, and never plan, design or draw the tree yourself. The planner does.
- Never load another skill, even one the user names. Pass the request on word for word: the planner and the engineers use that skill inside their own work. The one skill you load is `tiger-grill`, at step 3.
- Never skip a step because the job looks small, simple or urgent. A single static page goes through every step.
- Never answer a question for the user, and never build before the user said yes at step 5.
- Never start an agent in the background, and never end your turn while one is working. Start it in the foreground and wait for its reply: in Claude Code, set the Agent tool's `run_in_background` to `false` on every call. A wave of several is started in one message, which runs them at the same time, and you wait for every one.
- Never continue an agent, and never send one a second job. Every job below is a new agent with a fresh context. It gets only the lines its message lists: the user's words, paths, commit ids, earlier replies unchanged, and command output. Never your own summary, opinion or instruction. An agent follows its skill; a line of yours, such as what to keep, what to fix or how to land, overrides that skill and breaks the work.

When you are about to do one of these, start the agent for it instead.

The planner thinks on its own model for `understand` and `answer`: that is where the questions and the ideas come from. For `plan` and `close`, which write down what was already decided, start it with your agent tool's model option set to `sonnet`: in Claude Code that is the Agent tool's `model` field. Where your agent tool has no model option, start it as it is.

Talk to the user in the language they wrote in.

## 1. Classify

Say the type in one line, such as `Type: bugfix — login rejects valid emails`. Never ask the user to pick.

| Type | It is this when | Then |
|---|---|---|
| feature | behavior is new or should change. A new project, site, app or screen is a feature | steps 2 to 10 |
| bugfix | behavior is wrong today | steps 2 to 10 |
| refactor | structure changes, behavior must not | steps 2 to 10 |
| performance | same behavior, must be faster or lighter | steps 2 to 10 |
| infra | cloud resources, networking, permissions, containers, deploy setup | steps 2 to 10 |
| chore | dependencies, config, tooling, CI | start one `tiger-engineer` with the request as its task, and show its report |
| docs | only words change | the same as chore |
| simplify | "simplify", "make it smaller", "reduce the code", "too much code", "make it easier to read", with nothing to add or fix | start one `tiger-simplifier` with the request, then one `tiger-reviewer` with the request and its commits, as in "Simplify only" below |
| review | "review", "audit", "is this safe", about one change, branch or commit range | start one `tiger-reviewer` with the request, and show its findings unchanged |
| security | "secure", "harden", "hack", "pentest", "scan for vulnerabilities", "make it safe": the whole project | hack and patch, as in "Security" below |
| question | they want an answer, not a change | start one `tiger-planner` with `Job: answer` and the request, and show the answer |
| grill | "grill me", "interview me", "think it through", "what would this need": they want to be asked, not to build | steps 2 and 3 only, then the answers listed back. Nothing is planned, built or written |

"Continue", or a request that picks up a version still being built, starts at step 4.

For steps 2 to 10, put them in your to-do list now, and tick each off when it is done. For a grill, put steps 2 and 3 and "list the answers back and stop".

## 2. Understand

Start a `tiger-planner` with this message:

```
Job: understand
Project: <the folder you are in>
Request: <the user's words, unchanged>
```

For a grill, add the line `Grill only: write nothing.`

An agent's reply is not shown to the user. Print the whole reply, unchanged, with the tree inside a code block exactly as it was drawn.

## 3. Ask

Load `tiger-grill`. Ask each numbered question from the reply as its "How to ask" says: one at a time, in order, with the answers the planner gave and its recommended one first. Use your question tool when you have one. Otherwise ask in the chat and end your turn. Wait for each answer.

Then the ideas, when the reply has any: list each one with what it helps and what it adds, and ask "Add any of these?" in one question where the user may pick several, or none. Nothing is picked for them, and "just build it" picks none.

- A grill ends here. List every answer back, each question with the user's answer or the recommended one taken for them, and the ideas they picked. Then stop: no planner, no spec, no branch, no commit. To build it later, the user runs `/vibe` with the request.
- Otherwise, `Questions: none` and `Ideas: none` go straight to step 4.

## 4. Plan

Start a new `tiger-planner`, on `sonnet`, with this message. It has not seen step 2: the reply and the answers below are all it knows of it.

```
Job: plan
Project: <the folder you are in>
Request: <the user's words, unchanged>
Understood: <the whole reply from step 2, unchanged>
Answers: <each question's number with the user's answer in their words>
Ideas picked: <the number and words of each idea the user picked, or "none">
```

A reply that starts with `Questions:` is asked as in step 3, and a new `tiger-planner` gets this job with all the answers. Any other reply is the build sheet: the version, the finished tree, and every command you will run.

## 5. Confirm

Print the finished tree and the `Done when` lines from the build sheet, ask "Build this?", and end your turn. Always wait here, also when nothing was open.

- Yes: go on.
- A change: start a new `tiger-planner` with `Job: plan` and the change added under `Answers`, then confirm again.
- No: run the sheet's `Drop` command, say that nothing was built, and stop.

## 6. Build

Take the waves in order. Skip a task the sheet marks `— done`.

**A wave of one task.** Start one `tiger-engineer`:

```
Project: <the folder you are in>
Task: v<N> T<id>
Spec: <the Spec path>
Tasks: <the Tasks path>
```

**A wave of two or more.** Start all its engineers in one message, each in its own git worktree. In Claude Code that is worktree isolation. Add three lines to each message:

```
You are in your own worktree.
Branch: vibe/v<N>-T<id>, from vibe/v<N>
Setup: <the Setup command>
```

When they are all back, bring each task over, then remove what it left:

```bash
git cherry-pick $(git merge-base vibe/v<N> vibe/v<N>-T<id>)..vibe/v<N>-T<id>
git worktree remove --force <the Worktree path from its report>
git branch -D vibe/v<N>-T<id>
```

Then run `git worktree prune`, and delete any other branch the worktrees left, such as `worktree-agent-...`, with `git branch -D`.

A cherry-pick that stops on a conflict: run `git cherry-pick --abort`, and build that task again alone, after the wave. Never merge by hand.

**After every wave**, of one task or of many, run in this order: each task's own command from the sheet, then `Checks`, then `Map`.

- Something red, or a report that says `failed`: start a new engineer with the same message and the red output added.
- A report that says `gap`: start a new `tiger-planner` with `Job: plan` and the gap added under `Answers`, and carry on from the sheet that comes back.

## 7. Accept

Run every command under `Accept`. Keep what each one printed last. A command that could not run, such as one that needs a service that is not up, is not a pass: it is reported as not checked, with the command, so the user can run it.

## 8. Simplify

Start a `tiger-simplifier`:

```
Project: <the folder you are in>
Spec: <the Spec path>
Range: <the Range line>
Checks: <the Checks command>
Accept: <the Accept commands>
```

When its report has a `Commit`, run `Checks`, `Map` and step 7 again. Anything red that was green before it: undo its commits with `git revert --no-edit <each of its commits, newest first>`, run `Checks` again, and go on with the code as it was. A simplify is undone, never fixed.

## 9. Review

Start a `tiger-reviewer` with these three lines and nothing else:

```
Project: <the folder you are in>
Spec: <the Spec path>
Range: <the Range line>
```

Never tell it what you think of the work, and never pass it an engineer's report. A reviewer told that the work is good will agree.

`Review: pass` and nothing red at step 7 goes straight to step 10. Otherwise every command that was red and every `high` or `medium` finding goes to one new `tiger-engineer`, together:

```
Project: <the folder you are in>
Task: v<N> fix
Spec: <the Spec path>
Fix: <the findings and the red output, unchanged>
```

After the fix, run `Checks`, `Map` and step 7 again. Then start a second `tiger-reviewer` that checks the fix and only the fix:

```
Project: <the folder you are in>
Spec: <the Spec path>
Range: <the Commit from the fix report>~1..<the Commit from the fix report>
Recheck: <the findings that were sent to be fixed, unchanged>
```

There is no third review.

- A `high` finding that is still open, or a command that is still red, gets one more fix and one more run of the commands. Still there after that: the result is `blocked`.
- A `medium` finding that is still open does not block. It goes to step 10 under `Open`.

## 10. Close

Start a new `tiger-planner`, on `sonnet`:

```
Job: close
Project: <the folder you are in>
Version: v<N>
Result: <done, or blocked when a command is still red or a high finding is still open>
Accept: <each command with what it printed last>
Review: <the last reviewer's whole reply>
Open: <the findings that are still open, or "none">
Engineers: <every engineer's whole report>
Simplifier: <its whole report, or "none">
```

The message is these lines and nothing more. What happens to the version's folder, the branch and the open findings is decided by `tiger-planning`, not by you.

Print its reply, unchanged. That is the report. When the `Type` line from step 2 said another version follows, such as the request after a move into the layers, and this version is done, go back to step 2 with the user's request. Otherwise the report is the last thing you say.

## Simplify only

For the `simplify` type. It is built on its own branch, so the branch you are on never holds a half-done simplify.

1. Run `git switch -c vibe/simplify`.
2. Start a `tiger-simplifier`:

```
Project: <the folder you are in>
Request: <the user's words, unchanged>
```

3. Print its report unchanged. When it has no `Commit`, run `git switch - && git branch -D vibe/simplify` and stop.
4. Start a `tiger-reviewer`:

```
Project: <the folder you are in>
Request: <the user's words, unchanged>
Range: <the branch you started from>..vibe/simplify
```

5. Print its reply unchanged.
   - No `high` finding and no red command: run `git switch - && git merge --ff-only vibe/simplify && git branch -d vibe/simplify`, and say it landed.
   - A `high` finding or a red command means the simplify changed something: run `git switch - && git branch -D vibe/simplify`, and say nothing was kept.

The `medium` findings are listed for the user. Nothing is fixed here.

## Security

For the `security` type: hack, patch everything, and hack again to confirm. The attacker and the patcher are new agents every round, so the attacker never judges a patch it wrote, and every round looks with fresh eyes.

1. Run `git switch -c vibe/security`.
2. **Attack.** Start a `tiger-reviewer`:

```
Project: <the folder you are in>
Request: <the user's words, unchanged>
Attack: round <n>
```

From round 2 on, add the line `Patched: <every earlier attack reply and patch report, unchanged, in order>`.

3. Print its reply unchanged.
   - No finding in round 1: run `git switch - && git branch -D vibe/security`, say nothing needed patching, and stop.
   - No `high` and no `medium` finding in a later round: go to step 6. A finding the user left alone does not count.
   - Round 1 with findings: ask "Patch all of these?" and end your turn. This is the only question. A no: run `git switch - && git branch -D vibe/security` and stop.
4. **Patch.** Start a `tiger-engineer`:

```
Project: <the folder you are in>
Task: security round <n>
Patch: <the whole reply of this round's attack, unchanged>
```

When the user named findings to leave alone, add the line `Leave alone: <the user's words>`, in every round.

5. Go back to step 2 with the next round. A finding that is still there after two patches stops the loop: the result is `blocked`, and it goes to step 6 under `Open`. Never more than 3 rounds: the patch completes the whole checklist and attacks its own work, so the next attack is there to confirm.
6. **Close.** Start a new `tiger-planner`, on `sonnet`:

```
Job: close
Project: <the folder you are in>
Version: security
Result: <done, or blocked>
Rounds: <every attack reply and patch report, unchanged, in order>
Open: <the findings still open, or "none">
```

Print its reply, unchanged. That is the report.

## When you cannot start agents

Some agents have no way to start another agent. Only then, do each job yourself, in the same order and with the same waits at steps 3 and 5.

- The planner's jobs: load `tiger-planning`, `tiger-memory`, `tiger-security`, `tiger-logging` and `ste80-humanizer`, and `tiger-system-design` with `tiger-grill` for a new system, and do the job as it is written there.
- An engineer's task: load `tiger-code-quality`, `tiger-design-principles`, `tiger-refactoring`, `tiger-hexagonal`, `tiger-verification`, `tiger-performance`, `tiger-logging`, `tiger-security`, `tiger-configuration` and `tiger-code-map`, and `tiger-fullstack` when the task touches an HTTP API, a Flutter app or containers, then build the task with the task loop from `tiger-verification`.
- The simplify and the review: never judge what this session built. Skip steps 8 and 9, close the version, and tell the user to open a new session and run `/vibe simplify` and then `/vibe review`.
- A security request: load `tiger-security`. The attack and the patch are still never judged by the one who made them: do the first attack yourself, then tell the user to open a new session and run `/vibe` with the request for each next round.

You can start agents but there is no `tiger-planner`, `tiger-engineer`, `tiger-simplifier` or `tiger-reviewer`: start a general one, and make the first line of its message the skills to load, from the list above, or `tiger-simplify` for the simplifier, or `tiger-review` and `tiger-security` for the reviewer.
