---
name: tiger-simplify
description: Make working code easy for a person to read, smaller and faster, without changing what it does - cut what is not needed, make plain what is left, take out wasted work, one move at a time with the tests green. Use after a change is built and green, and when asked to simplify, shorten, clean up, speed up or make code easier to read.
---

# Simplify

The goal is code a person reads once and understands. Someone new to the project reads it top to bottom and can say what each function does, without jumping to other files and without running it in their head.

And it does no wasted work: it is at least as fast as before, and faster where a plain fix allows.

Three kinds of moves get there: cut what is not needed, make plain what is left, and take out the wasted work. They agree almost always: fewer parts and fewer passes are also easier to read. When they do not, easy to read wins: a cut or a speed-up that makes the code harder to follow is not made.

Simplify code that works. Code that is red is fixed first, by someone else.

## The limit

- For the same input, the program prints, returns, stores, sends and refuses exactly what it did before: the same output, error messages, exit codes, routes, status codes and files.
- What the spec or a rule of another skill asks for stays: the layers and their folders, a port for each outside system, the shape of the API, a named type for a value that means something.
- Every wall stays, even when no test fails without it and it looks like wasted work: a sign-in or owner check, a password check that also runs for an unknown account, a row-level policy and the line that names the caller, a rate, size or time limit, a cap on what a limiter or a cache keeps, an audit record, the log line of an error, a trace id. A second wall is not a duplicate.
- Every name the docs point to keeps its name: a test, a function, a command or a file named in `docs/`. The docs are not yours to change.
- No new file, layer, dependency, setting, option or comment.
- What is stored stays as it is. A table or a column nothing reads is reported under `Leftovers`, never cut here: taking it out can lose data, so the user decides.
- Never slower and never more memory: the time is measured before and after, and a move that makes it clearly slower is undone.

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
| two types with mostly the same fields, such as `Incoming` and the `Request` made from it | keep one, and pass it on |
| two types or functions that differ in one value, such as `PublicRoute` and `PrivateRoute` | one, with that value as a field or a parameter |
| a type that is made in one place and taken apart in the next, and carries two or three values | pass the values |
| a file with one small thing that one other file uses | move it there, when both are in the same layer |
| the same steps written twice | keep one and call it |
| a record or an answer built field by field in three places or more, with most fields the same each time | one function named for what it makes, that takes only what differs: `event.refused("no_such_todo")` |
| names that only choose a function: an enum, a table from route to name and a chain of `if` from name to function | one table from route to function |
| classes next to each other that each hold only the same one thing, such as the path of the database | one class, when their methods are about the same thing outside |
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
| a name that starts with an underscore | the same name without it. When two files then have the same name, name each for what it is |
| conditions nested two deep or more | refuse the wrong cases first and leave early |
| a dense line: a nested comprehension, a chained conditional, a long chain of calls | write it as plain steps with named values |
| a condition that needs a second look | give it a name: a variable, or a yes-or-no function |
| a function that does two things | split it into two, each named for its one thing |
| a bare number or string that means something | give it a name |
| something hidden: a side effect behind a lookup, state changed from inside a function, work done at import, magic that changes what a call does | make it seen: pass the value in, return the result, do the work where it is called |

These moves may add a few lines. They are worth it when the code reads easier. All in all the code gets shorter: when it did not, `Lines` says why. When making something seen would change what the program does, such as an error that is swallowed today, leave it and report it under `Hidden`: the user decides. "The smell and the move" in `tiger-refactoring` has more moves, and its discipline holds for every move here.

## Take out the wasted work

Go through the tables under "Always, from the first line" in `tiger-performance` for the code in scope: a loop inside a loop, a search of a list inside a loop, the same value worked out on every pass, a query or a request inside a loop, a whole file read when it can be streamed, a list built only to loop over it once. Fix each one you find the plain way the table gives.

Easy to read wins over fast. Wasted work is work that grows faster than the input: a loop inside a loop, a search of a list, a query or a request for each item. Taking that out may cost a line or two. Anything else for speed stays only when the code gets no longer and no harder to read, however much faster it measures: no text built piece by piece in a buffer that is passed around, no borrowed-or-owned type, no loop by hand where one plain call does it. What you leave for that reason goes under `Could be faster`, for the user.

What "Only with a measurement" lists is never added by a simplify: no cache, no parallel work, no hand-made data structure, nothing clever. Those are a performance change of their own.

## How

1. The scope is what you were given: the files a commit range changed, from `git diff --name-only <range>`, a folder, or the whole project's source and tests. Docs, generated files and lock files are never in it.
2. Run the checks and the tests. They must be green before you start. Red: change nothing, and say so with what it printed.
3. Take the "before":
   - Count the lines of code and of tests in the scope with `wc -l`.
   - Time the main work: one command that runs it on an input big enough to take about a second, made in a scratch folder outside the project that you delete before you report, such as a large file, many rows or many calls to the slowest route the tests use. Best of three runs. It is timed twice in all, here and in step 6, for two minutes at most: no build for a single move, no extra rounds for a small difference. When nothing in the scope does work that grows with its input, write `Speed: n/a` with why.
4. Tests first, alone. Go through every test file of the scope side by side, and write a list: each rule once, and next to it every test that proves it, in whatever file. A rule with two tests or more keeps one, on the function that decides it, with all the rows, and at most one row through the real entry that shows it is wired in. The rest go. A check the code makes in two places on purpose, such as the owner check in the use case and in the store, keeps one test for each place. Then cut what else is not needed and make the tests plain, with no product line changed. Every case of the spec's Cases tree keeps the test row that proves it, and every behavior a test proved is still proved. What a test sets up is part of its proof: a download test that no longer has a note in it proves nothing about notes.

   Run them and commit as `test(<scope>): simpler tests (simplify)`. Then show that nothing was lost. `git show HEAD -- <the test folders> | grep '^-'` prints every row, input, step and assertion that went: go down that list, not down your memory of it. For each, write the smallest mistake in the code that only this line would have caught, such as a number accepted as a title, a field missing from one kind of answer, half a body taken for a whole one, or a count that forgets after it was read. Make all of them in one script, each alone: break the line, run the tests, see one that stays go red, and put the file back with `git checkout -- <file>`. All green with the line broken: that row comes back, and you amend the commit. Another kind of wrong input is never a duplicate.
5. Then the code, with the tests unchanged: they are the judge now. Cut first, rename last: a renamed type that was not needed is still not needed.
   - List every type and every function of the scope, with what uses each. Go down the whole list with "Cut what is not needed" and ask "Is it needed?" from `tiger-code-quality` of each, and of its fields and parameters, not only of those that look odd. What stays is there for a rule of the spec, a wall or a port, or is used in more than one place, or makes a step clear that its body does not.
   - Then print what the code builds again and again, and go down that list too:

     ```bash
     git ls-files -- <the code folders of the scope> | grep -vi test | xargs grep -ohE '\b[A-Z][A-Za-z]+(::new)?(\(| \{)' | sort | uniq -c | sort -rn | awk '$1 >= 3' | head -12
     ```

     For each name, look at its places side by side. When most of what they pass is the same each time, they become calls of one function.
   - When the lists are done, make plain what is left.
   - One move at a time, the one that takes away the most first. Run the tests after each move. A red test means undo that move with `git checkout -- <files>` and go on to the next. Never fix forwards. A rename follows into the tests, and changes nothing else in them.
6. Run the acceptance commands, when there are any. Each prints what it printed before you started. Time the main work again with the same command and input. Less than a fifth apart is the same speed: write it down and go on. Slower than that: name the move that did it from the code, and undo it.
7. Read every function you changed as someone new to the project would, and say what it does in one plain sentence. When you cannot, or the sentence needs "and", it is not plain yet. Then read the whole diff with "Before you commit" from `tiger-code-quality`. A move that made something harder to read is undone.
8. Commit as `refactor(<scope>): simplify`.

Move only inside the scope. What could be simpler outside it is a leftover to report. "Nothing to do" is a fine result.

Nothing you did is hidden either. Every change is in the report, renames included. A change the report does not list is a finding against you.

## Report

```
Simplify: <the scope> — <done | nothing to do | blocked>
Lines: code <before> → <after>, tests <before> → <after>
Parts: types <before> → <after>, functions <before> → <after>, counted with one search command each. When none went, the three you looked at hardest, each with what stops working without it
Built often: <each name the command of step 5 printed, with its count before → after, and for one that stays above 3 what differs from place to place>
Speed: <the command and input> — <before> → <after>, or "n/a" and why
Proved twice: <each rule from your list that had more than one test: the tests it had → the ones it keeps, and why when it keeps more than one, or "none">
Still held: <each row, input, step and assertion that went: the mistake you made → the test that went red, or "no test was touched">
Cut: <each: file — what went — lines saved>
Made plain: <each: file — what changed for the reader>
Could be faster: <each: file — what, and what it would cost to read, or "nothing">
Faster: <each: file — the wasted work taken out>
Reads as: <each function you changed: its name — what it does, in one plain sentence>
Kept: <what looked cuttable and stays, with the spec line or rule that keeps it, or "nothing">
Hidden: <what the code does that a reader cannot see and you could not make seen without changing behavior, with file:line, or "nothing">
Leftovers: <what could be simpler outside the scope, and each table or column nothing reads, or "none">
Learned: <a fact about this project that the next engineer needs and cannot see in the code, or a memory note that is wrong, with what showed it, or "nothing">
Verified: <each command → what it printed before, then after>
Commit: <short shas, or "none">
```
