# Long tests

For a sheet with `Long` lines. "Step" means a step of `SKILL.md`. They run once, on the finished code. A line says the command, about how long it takes, the number it `passes when` it meets, and the files it `runs`.

1. Tell the user which one starts and about how long it takes.
2. Start it in the background with its output in a log file outside the project, and wait until it ends. In Claude Code that is the Bash tool's `run_in_background`, which wakes you when it ends. Long runs that share no machine part, such as one on the graphics card and one that only waits for the network, run at the same time. Otherwise start nothing else while one runs.
3. Read the end of the log. It passed when it ended without an error and its number meets `passes when`. Keep the number, and the commit it ran on, from `git rev-parse HEAD`.

A long run that needs another machine, or data that is not here, is not run: give the user its command, and report it as not checked.

One that is red gets the fix message of step 10, then `Checks`, `Map` and `Accept`, then this step again. A long run that passed is run again only when something it uses has changed. This command exits 0 when nothing has:

```bash
git diff --quiet <the commit it passed on> HEAD -- <the files and folders after "runs">
```

Still red after a second fix: the result is `blocked`.
