---
name: tiger-verification
description: Test-first building and proof that work is done - the red, green, simplify, verify, commit loop, one test row for every leaf of the decision tree, linters and type checks after every task, hostile input, screens checked with Playwright, few and fast tests, long runs once, and the feature shown working to the user. Use when building a task, writing tests or acceptance criteria, speeding up a test suite, or before saying anything is done.
---

# Verification

A verification is a command and the result you expect from it. Nothing is done until you ran it and read what it printed.

Use the project's own test runner. If it has none, use the standard one for its language. Do not add a test framework the project does not need. The one fixed choice: a web page, the web build of a Flutter app included, is checked with Playwright, and a Flutter screen on a device with Flutter's `integration_test`.

## The task loop

Every task:

1. **Red** — write the test or check first, run it, and watch it fail because the behavior is missing, not because of a typo or a missing import.
2. **Green** — write the least code that makes it pass.
3. **Simplify** — go through "Before you commit" in `tiger-code-quality` over your whole diff and fix every hit. The tests stay green.
4. **Verify** — run the task's verification, the static checks, and the fast tests (unit and use case).
5. **Commit** — one commit for the task: its code and its tests.

When a check fails, say what you think is wrong, and what it will print if you are right, before each new attempt. Stop after three attempts, or when two print the same thing, and report what you tried and what you saw.

A test for code that is there already, such as the base's, cannot be red first. Write it, see it pass, then break the line it protects, see it fail, and put the line back. A test that stays green while its line is broken proves nothing: rewrite it.

## The base

Only for a message with the line `Base:`. Several engineers build on it at the same time, right after you, so what is wrong here is wrong in all of their work. And they all wait for it, so it is small.

1. **What the tracks share**, exactly as the spec writes it: the types, the ports, the signatures, the tables, the settings. And each file that two tracks would both touch, such as the list of routes, the list of modules or the menu, with each track's place ready: an empty module of its own, already named in the list. After you, no two tracks need the same file.
2. **In a project where nothing runs yet, the thinnest path that really runs**, from where the user starts to where the data is kept: one thing done well, when all goes well. The real entry, the real rule, the real store, in the folders of `tiger-hexagonal`. Not a mock-up. A rule about money, permissions or deleting that the path goes through is built right, as the user answered it.
   In a project that already runs, build no path: that is a track's work, and every minute here is a minute for each engineer who waits. What a track will fill answers with a plain "not built yet" error.
3. **The walls all tracks stand behind that are not there yet**, each with its test: the sign-in layer, the limits, the policy of each table, the audit table and its port. Two tracks would each build them again.
4. **Nothing else.** The other cases and screens belong to the tracks, with the walls of what a track adds. What is not built yet ends in a plain error, never in a wrong result.
5. **Tests**: one that runs the path, when there is one, and one for each shared type or function that holds a rule. The tests that were there before stay green, and so do the static checks.
6. When you built a path for a feature: show it, as below.

## Show it

For a message with the line `Show:`, and for a base that built a path for a feature. The user sees what you did, so they do not have to start anything.

1. Start it on this machine only, listening on `127.0.0.1`, and use it the way the user would: three to six steps. The main path first. When the whole feature is built, also one thing a user would get wrong.
   - A screen: click through it with Playwright and save a picture after each step that matters, in a new folder outside the project. Open every picture and look for each of these: an empty box or strip, two things that touch or overlap, text that is cut off, something out of line with its neighbors, a message that does not say what it is about, such as a bare "Done." A blank, broken or ugly screen is fixed first, not shown.
   - An API: the request that was sent, and the answer. The user gets a line they can paste, with a test token or a test sign-in in it, never a description of a header.
   - A command: what was typed, and what it printed.
2. What you see is wrong, although every test is green: it is a bug. Fix it test-first, and show the fixed one.
3. Run the start line the user gets once, in their shell, in the background, and wait at most 20 seconds for an answer. No answer: give the line that starts the built program itself. Do not look for the reason: the feature is shown already.
4. Stop every server you started. Put the folder of the pictures, and anything else that stays on the disk, on the `Left behind` line of your report.

## Rules

- Every task and every acceptance criterion has a verification written before the work.
- It must fail first. A check that never failed proves nothing.
- Done means you ran it in this session, after your last change, and read the output. "Should pass" is not done.
- It must tell right from wrong. Ask: would the laziest wrong implementation also pass? If yes, add the input that separates them.
- Verify what the user runs, the way they run it: an API with a real request, a command line tool with a real call, a screen in a real browser.
- Fix the code, not the test. Change a test only when it contradicts the spec, and say so.
- Tests, probes and showing use data made for them: a local or throwaway database, a test account, a fake of an outside service. Never a database, a bucket or an account that is not on this machine, also when `.env` points at it, and nothing that sends a real message or takes a real payment.
- What you could not verify, you say plainly.

## Evidence

Write what the command printed, not what you hoped. One line:

```
done: yes — failed first (3 != 4), then 14 passed — commit a1b2c3d
```

## Static checks, every time

After every task, and again at acceptance, run the formatter check, the linter and the type checker, with warnings counted as failures.

| Language | Run |
|---|---|
| Rust | `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings` |
| Python | `ruff format --check .`, `ruff check .`, and the type checker the project uses |
| JavaScript, TypeScript | `eslint .` and `tsc --noEmit` |
| Go | `gofmt -l .` (must print nothing) and `go vet ./...` |
| Dart, Flutter | `dart format --output=none --set-exit-if-changed .` and `flutter analyze` |
| anything else | the formatter, linter and type checker that are standard for it |

- The commands the project already defines in its scripts, Makefile or CI come first.
- A project with none gets the standard ones for its language, set up once, as its own task.
- Fix what a check reports. Do not silence it with an ignore line or a looser rule.
- The commands are in `docs/agent/architecture.md` under Commands. The planner keeps them there.
- The code map is rebuilt after every task as well, by whoever lands the task. See `tiger-code-map`.

## Test only what can break

A test earns its place when it would fail if one of our own rules were broken. Before you write one, name the rule it protects. No rule, no test.

Do not test:

- the language, the standard library, the framework, the ORM or any library — they have their own tests
- getters, setters, constructors, plain field-to-field mapping, or any code with no decision in it
- the same rule a second time at another layer. "A session ends after 30 minutes" is one test with its rows on the function that decides it. The API test sends one ended session, sees 401, and so proves the rule is wired in. It does not try 29 and 31 minutes again, and neither does the use case test. A check the code makes in two places on purpose, such as the owner check in the use case and in the store, has one test for each place
- how the code does something, instead of what it returns

One rule gets one test, with its edges as rows of that test. Rows are not separate tests.

Plain create, read, update, delete needs about a dozen tests, not thousands: one per rule of ours (what is required, what must be unique, who is allowed), one adapter test per query we wrote by hand that no API test already runs against the real database, and one journey that creates, reads, changes and deletes a record. The framework already proves that saving and loading work.

Test code longer than the code it tests is a sign of too many tests, or of rows written too long. Stop and cut: keep the one test per rule with a row for every case, and make each row short. Never cut a case to get there. When it is still longer, say why on the `Size` line of the report.

A test, fixture, helper or journey for behavior that was removed or replaced is deleted with it, in the same task.

When a suite has grown too big, delete the tests that repeat the framework, that repeat another test, or that break on every refactor without any rule changing. Every rule must still have its test afterwards.

## Tests are code too

Test code follows every rule in `tiger-code-quality`. On top of that:

- The name states the rule it proves, in the form the test framework expects: `a_position_below_one_is_refused`.
- Three parts in this order: set up, do the one thing, check the result.
- The expected value is written out. A test never works out its expected answer with the logic it is testing, and it has no `if`.
- A table with more than three values per row names them, so nobody has to count positions. Name them once where the language allows: in pytest, in `parametrize`'s list of names, with each row a plain tuple. Where it does not, as in Rust or Go, one small struct for the whole table, each row on one line where it fits.
- A row is as short as it can be and still read well: the smallest input that proves its leaf, and the expected value in its plainest form, such as `[WordCount("the", 2), WordCount("cat", 1)]` on one line, or the exact text printed. One line where it fits. A row the formatter spreads over ten lines has an input bigger than its rule needs.
- Set up only what this test needs. Shared test data has a name that says what it is.
- A port is replaced by one small in-memory version of it. Our own functions are never mocked.

## Keep tests fast

Slow tests stop being run. Put each check at the lowest layer that can prove it.

| Layer | Proves | How many | Each takes |
|---|---|---|---|
| unit, on the domain | a rule is right | most of them | milliseconds |
| use case, with in-memory adapters | a whole user action works, with no browser and no network | one per user action and each way it fails | milliseconds |
| adapter, against the real thing | the query, the request, the file format | a few per adapter | under a second |
| journey, end to end through the real entry | the parts are wired together | a handful: the paths the product lives on | seconds |

Do not prove a rule through the screen when a unit test can prove it. A journey proves the wiring, once.

### What runs when

| When | Run | Should take |
|---|---|---|
| after every task | the task's check, the static checks, and all unit and use case tests | seconds |
| acceptance | that, plus the adapter tests and journeys this change touches, plus the smoke journeys | a few minutes at most |
| once, on the finished code, when acceptance is green | the long runs | as long as they take |
| before a release, or in CI | everything, journeys in parallel across workers | minutes |

Run journeys in parallel with the runner's own option: workers, `-n auto`, shards.
No test waits for real time, and none pays for strength it does not check. The clock and each time limit are handed in, so a test of "cut off after ten seconds" hands in a tenth of a second and checks apart that the setting is ten. Password hashing runs at its lowest cost in every test but the one that checks the real cost.

Never cut a test run to its last line, such as with `tail -1`: when it is red, that line says how many failed and not which. Print the names of the failed tests and what they printed, such as with `pytest -q -rf` or `grep -A 15 FAILED`.

A test that is red once and green the next time, with nothing changed, is unsteady. Run that one test alone ten times, in one command, and read what it printed when it failed. You do not know which one it was: run the whole suite three more times at most, then report it. You wrote it, or the cause is plain: fix it. Otherwise name it under `Leftovers` in your report, with what it printed, and go on.

A run that is over its time is a defect. Read the runner's timing report, take the slowest tests first, and fix them by moving the check down a layer, cutting the setup, or removing a wait. Never fix it by skipping tests.

### Long runs

A long run is a check that takes more than about five minutes and cannot be made faster: training or judging a model, a load test, a pass over all the data. Everything that runs fast is run as you go. Only what is left waits for the end.

- **A small twin for each.** The same command on a tiny input, such as a few rows and two training steps, in under a minute. It is one of the fast tests and runs after every task, so a crash, a wrong shape or a missing file shows in a minute and not after an hour. It proves that the pipeline runs, not that the result is good.
- **Once, on the finished code**: built, simplified, and every fast check green. The one who conducts the work runs it. An engineer, a simplifier and a reviewer never do: they run the twin.
- **A number to pass**, written in the spec before the run: `accuracy on the held-out set at least 0.91`. "It finished" is not a pass.
- **A fixed seed**, in the twin too, so the same code prints the same numbers. Then equal numbers before and after a simplify show that nothing changed.
- **Again only when a file it runs has changed since it passed**, such as by a fix. A pass is proof for the code it ran on, and for no other.

## The cases come from the decision tree

Do not think up edge cases while writing tests. They were derived before the spec was written, with `tiger-decision-tree`, and they sit in the tree drawn in the spec's Cases section.

- Every leaf of that tree is a row of one table-driven test. No leaf is skipped, and no row is added that the tree does not have.
- A case you find while building that the tree lacks is a gap. Report it. Do not decide it yourself.
- The code's trees of the functions you change, in `docs/agent/tree.md`, mark each path no test runs as `no test`. Each one your task touches gets its row.

## Inputs that can tell right from wrong

| Checking | Use |
|---|---|
| sums and rounding | at least two values with fractions |
| ranges and limits | just below, exactly on, just above |
| first or last wins | duplicates with different contents |
| filters | at least one item that must be left out |
| counts | zero, one, many |
| ordering | input that is not already sorted |
| random or time | a fixed seed and a fixed clock |

Some runners exit 0 when no test matched. Assert the count: `... | grep -q "1 passed"`.

## Input from outside

Wherever data from outside first enters the program — a request handler, command line arguments, a file, an environment variable, a queue message, anything parsed — it is turned into typed values once, and what is wrong is refused there.

How hard to push depends on who can send it:

| Who can send it | Check |
|---|---|
| anyone: a public API, a form, an upload, a webhook | every row of the list below |
| a trusted caller, or the user's own file or command line | the shape and the types, and anything that would otherwise give a wrong answer without an error |

Refuse bad input with the least machinery: a schema or validation library the project already has, or the typed value's own constructor. Do not write a checking function per field. Do not invent a limit, a field or a rule the spec does not give: if you think one is needed, report it.

The list, for input that anyone can send. Write it as one table-driven test, one row per case, before the code:

1. the wrong type in each field: a list, object, null, boolean or number where text is expected, and the reverse
2. a missing field, an unknown extra field, an empty body
3. an empty string, only spaces, an empty list
4. numbers too big to hold (`1e400`, a 400-digit integer), both coming in and as the result of the calculation
5. results that are not real numbers (overflow, 0/0)
6. a huge payload, a very long string, deep nesting
7. unicode, control characters, NUL, emoji, right-to-left text
8. negative, zero, and one-off at every limit
9. duplicate keys, ids or repeated parameters
10. path traversal and injection wherever a value reaches a path, query, shell or template
11. the wrong content type, a malformed or cut-off body
12. the same request sent twice, or twice at once

Two rules cover every row. No row may crash or return a server error: each is rejected with the exact error the spec names, and a catch-everything handler does not count. Every successful output must parse with a strict parser.

When a row finds a bug, fix the whole family — every field, every operation that can fail the same way — not the single row.

Where a schema or a validation library already rejects a row, write one test proving it is switched on for that entry point. Do not test the library row by row.

## Screens and journeys

A screen is verified with Playwright, in a real browser, against the real running app, and a journey is one user goal through the whole app. How to write both so that they are fast and never flaky is in `screens.md`, in this skill's folder. Open it when you build, change or check a screen or a journey. A screen change that Playwright never clicked through is not verified.

## Services

Start it, wait until it answers, run the check, and always stop it, also when the check fails. Put a timeout on every step.

## What cannot be automated

For a visual judgment, real hardware, or a third party's live system: write the exact steps and what the person should see, and mark it `needs a human check`. Never mark it verified.
