# Several engineers at the same time

For a sheet with a `Base` or with more than one track. "Step" means a step of `SKILL.md`.

## Base

Only when the sheet has one. The tracks are built on it, so it comes first and alone. Start one `tiger-engineer`:

```
Project: <the folder you are in>
Base: v<N> <the task ids of the Base line>
Spec: <the Spec path>
Tasks: <the Tasks path>
```

Then run the command of the Base line, `Checks` and `Map`. No track starts before all of it is green: something red, or a report that says `failed` or `gap`, is handled as "When something is red" in step 7 says. When the report has `Shown` and `Try it` lines, print them, unchanged, with the full path of every picture, and say in one line that the rest is being built now. Do not wait for an answer: go straight on. When the user does say something about it, treat it as a change in step 8.

## Tracks

Take every track that can start: its `after` is `base`, or a track that is joined already. Start them all in one message, at most four at a time, each in its own git worktree. In Claude Code that is worktree isolation. When more than four can start, the rest go in the next message.

```
Project: <the folder you are in>
Track: v<N> <letter> — <its task ids>
Spec: <the Spec path>
Tasks: <the Tasks path>
You are in your own worktree.
Branch: <the branch on its Track line>, from <the branch on the Branch line>
Setup: <the Setup command>
Learned: <the paths of the reports of the base and of the tracks joined so far: read only their `Learned` lines, or "nothing">
```

When a version is continued, a branch `<track branch>` that is still there holds work of an earlier session: join it first, as below, and leave out each task whose id is in `git log` after that. When git refuses to remove its worktree, because a file there is not committed, free the name and leave the folder for step 12: `git -C <the worktree> switch --detach && git branch -D <track branch>`.

When they are all back, join them one at a time. After each, run the commands of its tasks, so that something red names its track. Then remove what it left:

`<branch>` is the version's branch, from the `Branch` line of the sheet, and `<track branch>` the one on the `Track` line.

```bash
git cherry <branch> <track branch> | sed -n 's/^+ //p' | xargs -r git cherry-pick
git cherry <branch> <track branch> > /dev/null && ! git cherry <branch> <track branch> | grep '^+' && git worktree remove <the Worktree path from its report> && git branch -D <track branch>
```

- The first line joins what is not joined yet, so it can be run again. The second deletes the worktree and the branch only when every commit is joined, and frees its build folder.
- `unknown commit` means the engineer committed on another branch, such as `worktree-agent-...`. `git worktree list` names it: use that name in both lines. A line that starts with `+` is a commit that is not joined: keep both, and find out why.
- Never add `--force`. When git refuses because a file in the worktree is not committed, free the name as above for a continued version, leave the worktree, put it on the list for step 12, and show the user the file.
- A cherry-pick that stops on a conflict: run `git cherry-pick --abort`, delete that track's worktree and branch, and build the track again alone, after the others. Never merge by hand.
- Then run `git worktree prune`, and for every other branch the worktrees of this run left, such as `worktree-agent-...`: `git cherry <branch> <left branch> > /dev/null && ! git cherry <branch> <left branch> | grep '^+' && git branch -D <left branch>`. It deletes the branch when each of its commits is joined. A line that starts with `+` is work that is not: join it in the same way.

After the last one, run `Checks`, then `Map`. A report is not proof: these are.
