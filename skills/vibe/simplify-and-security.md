# Simplify and security

The two types of `/vibe` with a loop of their own. The rules under "What you never do" in `SKILL.md` hold here too. Both need a clean folder: when `git status --short -uno` prints something, that is the user's own work. Show it, ask them to commit it or put it away first, and wait. When git says that the branch below exists already, it is not yours: use another name, such as `refactor/simplify-2`, in every command below.

## Simplify only

For the `simplify` type. It is built on its own branch, so the branch you are on never holds a half-done simplify.

1. Make the reports folder, as step 1 of `SKILL.md` says, and run `git switch -c refactor/simplify`.
2. Start a `tiger-simplifier`, with your agent tool's model option set to `opus`: on a whole project it cuts about twice as much as the smaller model that tidies one feature. Where your agent tool has no model option, start it as it is.

```
Project: <the folder you are in>
Request: <the user's words, unchanged>
```

3. Print its report unchanged. When it has no `Commit`, run `git switch - && git branch -D refactor/simplify` and stop.
4. Start a `tiger-reviewer`:

```
Project: <the folder you are in>
Request: <the user's words, unchanged>
Range: <the branch you started from>..refactor/simplify
```

5. Print its reply unchanged.
   - No `high` finding and no red command: run `git switch - && git merge --ff-only refactor/simplify && git branch -d refactor/simplify`, and say it landed.
   - Every `high` finding is about a test that no longer catches something, and none says that the program itself changed: the simpler code is kept and the proof comes back. Start one `tiger-engineer` with the message below, then run the tests and the command of each finding: a test must go red now. All of them do: land it as above. One does not: do the next line.
   - A `high` finding that the program itself changed, or a red command: run `git switch - && git branch -D refactor/simplify`, and say nothing was kept.

```
Project: <the folder you are in>
Task: simplify fix
Fix: every `high` finding in <the folder>/review.md. Change tests only, never product code.
Report file: <the folder>/fix.md
```

The `medium` findings are listed for the user and not fixed. Delete the reports folder at the end.

## Security

For the `security` type: hack, patch everything, and hack again to confirm. The attacker and the patcher are new agents every round, so the attacker never judges a patch it wrote, and every round looks with fresh eyes.

1. Make the reports folder, as step 1 of `SKILL.md` says, and run `git switch -c fix/security`.
2. **Attack.** Start a `tiger-reviewer`:

```
Project: <the folder you are in>
Request: <the user's words, unchanged>
Attack: round <n>
Report file: <the folder>/attack-<n>.md
```

From round 2 on, add the line `Patched: <the paths of every earlier attack report and patch report, in order>`.

3. Print its reply unchanged.
   - No finding in round 1: run `git switch - && git branch -D fix/security`, say nothing needed patching, and stop.
   - No `high` and no `medium` finding in a later round: go to step 6. A finding the user left alone does not count.
   - Round 1 with findings: ask "Patch all of these?", and in the same message what the user has to decide or give for each finding that says it needs that, with what you were told is recommended. End your turn. This is the only time you ask. A no: run `git switch - && git branch -D fix/security` and stop.
4. **Patch.** Start a `tiger-engineer`:

```
Project: <the folder you are in>
Task: security round <n>
Patch: <the folder>/attack-<n>.md
Report file: <the folder>/patch-<n>.md
```

Add two lines when there is something for them, in every round and to the attack too: `Decided: <the user's answers, in their words>`, and `Leave alone: <the findings they named, and each one that needs a decision they did not give>`. What is left alone goes under `Open` at the close.

5. Go back to step 2 with the next round. A finding that is still there after two patches stops the loop: the result is `blocked`, and it goes to step 6 under `Open`. Never more than 3 rounds: the patch completes the whole checklist and attacks its own work, so the next attack is there to confirm. After a third patch no attack follows: run the project's tests and the command of each finding in the last attack report yourself. A finding that is still there goes under `Open`, and a red test or a `high` one makes the result `blocked`.
6. **Close.** Start a new `tiger-planner`, on `sonnet`:

```
Job: close
Project: <the folder you are in>
Version: security
Branch: <the branch you made in step 1>, cut from <the branch you were on before it>
Land: into <the branch you were on before it>, then delete <the branch you made>
Result: <done, or blocked>
Reports: <the folder>: read every file in it, the rounds in order
Open: <the findings still open, or "none">
Report file: <the folder>/close.md
```

Print its report, unchanged. Then delete what the patch reports list under `Left behind`, and the reports folder, as "Then clean up" in step 12 of `SKILL.md` says.
