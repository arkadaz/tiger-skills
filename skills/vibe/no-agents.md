# When you cannot start the agents

You can start agents, but there is no `tiger-planner`, `tiger-engineer`, `tiger-simplifier` or `tiger-reviewer`: go on as `SKILL.md` says with general ones, and make the first line of each message the skills to load, from the list below, or `tiger-simplify` for the simplifier, or `tiger-review` and `tiger-security` for the reviewer.

You cannot start any agent: do each job yourself, in the same order and with the same waits at steps 3, 5 and 8. There are no tracks then: build the tasks one after another.

- The planner's jobs: load `tiger-planning`, `tiger-memory`, `tiger-security`, `tiger-logging` and `ste80-humanizer`, and `tiger-system-design` with `tiger-grill` for a new system, and do the job as it is written there.
- An engineer's task: load `tiger-code-quality`, `tiger-design-principles`, `tiger-refactoring`, `tiger-hexagonal`, `tiger-verification`, `tiger-performance`, `tiger-logging`, `tiger-security`, `tiger-configuration` and `tiger-code-map`, and `tiger-fullstack` when the task touches an HTTP API, a Flutter app or containers, then build the task with the task loop from `tiger-verification`. Load `tiger-terraform` too when it touches infrastructure. The base and the showing are done as "The base" and "Show it" in `tiger-verification` say.
- The simplify and the review: never judge what this session built. Skip step 9. In step 10 run every `Accept` command yourself, and fix a red one as that step says. Do steps 11 and 12, and tell the user to open a new session and run `/vibe simplify`, but not after a bug fix, and then `/vibe review`.
- A security request: load `tiger-security`. The attack and the patch are still never judged by the one who made them: do the first attack yourself, then tell the user to open a new session and run `/vibe` with the request for each next round.
