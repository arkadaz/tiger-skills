---
name: tiger-simplify
description: Make working code easy for a person to read, smaller and faster, without changing what it does. The goal - someone new to the project reads it once, top to bottom, and understands it, and it does no wasted work. Three kinds of moves - cut what is not needed (dead code, duplicates, a helper, type or layer that only passes things on, a check for a case that cannot happen, hand-written code the language already does, tests that prove the same case twice) and make plain what is left (names in the words of the problem, flat steps, one idea per line, no clever code, nothing hidden), and take the wasted work out (the right data structure, one pass, work moved out of loops, the fewest round trips), timed before and after. The limit - the same output, errors, routes and stored data for every input, and every rule of the other skills kept. Tests green first, tests cut alone, then the code one move at a time with the tests unchanged, a red move undone and never fixed forwards. Use after a change is built and green, when asked to simplify, shorten, clean up, speed up or make code easier to read, and in the simplify stage of /vibe and /manual.
---

# Simplify

The goal is code a person reads once and understands. Someone new to the project reads it top to bottom and can say what each function does, without jumping to other files and without running it in their head.

And it does no wasted work: it is at least as fast as before, and faster where a plain fix allows.

Three kinds of moves get there: cut what is not needed, make plain what is left, and take out the wasted work. They agree almost always: fewer parts and fewer passes are also easier to read. When they do not, easy to read wins: a cut or a speed-up that makes the code harder to follow is not made.

Simplify code that works. Code that is red is fixed first, by someone else.

## The limit

- For the same input, the program prints, returns, stores, sends and refuses exactly what it did before: the same output, error messages, exit codes, routes, status codes and files.
- What the spec or a rule of another skill asks for stays: the layers and their folders, a port for each outside system, the shape of the API, a named type for a value that means something.
- Every wall stays, even when no test fails without it: a sign-in or owner check, a row-level policy and the line that names the caller, a rate or size limit, an audit record, a trace id. A second wall is not a duplicate.
- Every name the docs point to keeps its name: a test, a function, a command or a file named in `docs/`. The docs are not yours to change.
- No new file, layer, dependency, setting, option or comment.
- Never slower and never more memory: the time is measured before and after, and a move that makes it slower is undone.

## Easy to read

This is what the code looks like when you are done:

- Each function does the one thing its name says, in a few plain steps from top to bottom. Wrong cases are refused first, so the normal path is not buried under conditions.
- Names say what a thing is in the words of the problem: `unpaid_orders`, `seats_left`, never `data`, `items`, `tmp`, `res`, `handle` or `process`.
- One idea per line. A step that needs thought gets a named value: `is_weekend = day in WEEKEND`, then `if is_weekend:`.
- Nothing clever: no nested comprehension, no chained conditional expression, no lambda holding logic, no trick with truthiness or operators that needs a second look, no regular expression where a plain string method does.
- A value that means something has a name, and a number that means something is a named constant.
- Nothing is hidden. What a function does is seen at its call and in its body: its inputs come in as parameters, and its results go out as return values or in a name that says so, such as `save_order`. No side effect behind a name that sounds like a question or a lookup, no global or module state changed from inside a function, no error swallowed, no work done at import or in a constructor, and no magic that changes what a call does, such as a decorator, reflection, a dynamic attribute or a patched library.
- It needs no comment to follow.

## Cut what is not needed

| You see | Cut |
|---|---|
| code, a parameter, a field, an import or a constant nothing uses | delete it |
| a function, type or class used once that hides nothing and whose name says no more than its body | inline it |
| a wrapper, a layer or an interface that only passes calls on, inside the core | call the real thing |
| the same steps written twice | keep one and call it |
| a check for a case that cannot happen, shown by the types or by every caller | delete it |
| hand-written code that the language, its standard library or a dependency the project already has does | call that |
| a variable read once, right below, whose name says no more than the expression | use the expression there |
| a test that proves the same case as another | delete the copy |
| test rows written long, such as a type per row or one field per line | one row per line, as `tiger-verification` says |
| a fixture, helper or mock used once | inline it |
| a test of the language, a library or a framework | delete it |

## Make plain what is left

| You see | Do |
|---|---|
| a name that says nothing, or the wrong thing | rename it in the words of the problem |
| conditions nested two deep or more | refuse the wrong cases first and leave early |
| a dense line: a nested comprehension, a chained conditional, a long chain of calls | write it as plain steps with named values |
| a condition that needs a second look | give it a name: a variable, or a yes-or-no function |
| a function that does two things | split it into two, each named for its one thing |
| a bare number or string that means something | give it a name |
| something hidden: a side effect behind a lookup, state changed from inside a function, work done at import, magic that changes what a call does | make it seen: pass the value in, return the result, do the work where it is called |

These moves may add a few lines. They are worth it when the code reads easier. When making something seen would change what the program does, such as an error that is swallowed today, leave it and report it under `Hidden`: the user decides. "The smell and the move" in `tiger-refactoring` has more moves, and its discipline holds for every move here.

## Take out the wasted work

Go through the tables under "Always, from the first line" in `tiger-performance` for the code in scope: a loop inside a loop, a search of a list inside a loop, the same value worked out on every pass, a query or a request inside a loop, a whole file read when it can be streamed, a list built only to loop over it once. Fix each one you find the plain way the table gives.

What "Only with a measurement" lists is never added by a simplify: no cache, no parallel work, no hand-made data structure, nothing clever. Those are a performance change of their own.

## How

1. The scope is what you were given: the files a commit range changed, from `git diff --name-only <range>`, a folder, or the whole project's source and tests. Docs, generated files and lock files are never in it.
2. Run the checks and the tests. They must be green before you start. Red: change nothing, and say so with what it printed.
3. Take the "before":
   - Count the lines of code and of tests in the scope with `wc -l`.
   - Time the main work: one command that runs it on an input big enough to take about a second, made in a scratch folder outside the project, such as a large file, many rows or many calls to the slowest route the tests use. Best of three runs. When nothing in the scope does work that grows with its input, write `Speed: n/a` with why.
4. Tests first, alone. Cut the tests and make them plain with no product line changed. Every case of the spec's Cases tree keeps the test row that proves it, and every behavior a test proved is still proved. Run them, then commit as `test(<scope>): simpler tests (simplify)`.
5. Then the code, with the tests unchanged: they are the judge now. One move at a time, the one that helps the reader most first. Run the tests after each move. A red test means undo that move with `git checkout -- <files>` and go on to the next. Never fix forwards. A rename follows into the tests, and changes nothing else in them.
6. Run the acceptance commands, when there are any. Each prints what it printed before you started. Time the main work again with the same command and input. Slower than before: find the move that did it and undo it.
7. Read every function you changed as someone new to the project would, and say what it does in one plain sentence. When you cannot, or the sentence needs "and", it is not plain yet. Then read the whole diff with "Before you commit" from `tiger-code-quality`. A move that made something harder to read is undone.
8. Commit as `refactor(<scope>): simplify`.

Move only inside the scope. What could be simpler outside it is a leftover to report. "Nothing to do" is a fine result.

Nothing you did is hidden either. Every change is in the report, renames included. A change the report does not list is a finding against you.

## Report

```
Simplify: <the scope> — <done | nothing to do | blocked>
Lines: code <before> → <after>, tests <before> → <after>
Speed: <the command and input> — <before> → <after>, or "n/a" and why
Cut: <each: file — what went — lines saved>
Made plain: <each: file — what changed for the reader>
Faster: <each: file — the wasted work taken out>
Reads as: <each function you changed: its name — what it does, in one plain sentence>
Kept: <what looked cuttable and stays, with the spec line or rule that keeps it, or "nothing">
Hidden: <what the code does that a reader cannot see and you could not make seen without changing behavior, with file:line, or "nothing">
Leftovers: <what could be simpler outside the scope, or "none">
Verified: <each command → what it printed before, then after>
Commit: <short shas, or "none">
```
