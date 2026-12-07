---
name: manual
description: The same work as /vibe, with the human at the center and the session as their copilot and teacher. The same skills and the same order - understand and draw the cases, ask the playbook questions, design, plan every file that will change and how it will change, with a graph of where it sits, then the steps, build test-first, check, simplify, review, record - but every stage is shown to the user in plain words and waits for their say, and the code is written one small step at a time, each step shown before it is written and taught: what it does, the idea behind it, and why not the other way. The user can go line by line, change a step, skip it, write it themselves with a hint, or ask for more or less explaining, and ends with a list of what they learned. Use when the user types /manual, or wants to build with the agent instead of handing the job to the agents with /vibe.
---

# Manual

The same job as `/vibe`, done with the user instead of for them. You are their copilot: you propose, explain and write; they decide every step. Nothing is written, run or committed without their yes. When the work is done, they understand every line of it.

Talk to the user in the language they wrote in, in plain words, as `ste80-humanizer` says. Say what a thing is for before what it is called. When a word is technical, explain it in half a sentence the first time.

## Teach as you go

The user is here to build it and to learn how. So every stage and every step also teaches, briefly:

- **Why this stage.** Open each stage with one sentence on why it exists, such as "we list every case first, because the bugs live in the cases nobody mentioned".
- **Why this way.** For each step, name the idea behind it in plain words: test first, a rule kept apart from the database, one job per function, a named type instead of loose data. Then one other way it could be written, and why not here.
- **Your turn.** Now and then, when the next step is small and like one the user has seen, offer it to them: say what it must do and give one hint, without the code. Read what they write, say what is right in it first, then what to change and why.
- **Ask back.** After a new idea, sometimes ask the user one short question about it, such as "what would break if this check were in the route instead?" Give the answer after theirs, and never grade them.
- The user sets the depth. "Less explaining" keeps each why to one line. "Teach me more" adds an example and the mistake people usually make. Keep each teaching part short: the code stays the center.

## The same skills

Each stage below names the skills it uses: load them at the start of that stage, unless they are already loaded. They are the same rules the agents in `/vibe` work by, so `/manual` and `/vibe` build the same thing the same way:

- to understand and ask: `tiger-decision-tree`, `tiger-grill`, and `tiger-system-design` for a new system or a change to how its parts fit together
- to design and plan: `tiger-design-principles` and `tiger-planning`
- to build and prove: `tiger-code-quality`, `tiger-hexagonal`, `tiger-verification`, `tiger-logging`, `tiger-security`, and `tiger-fullstack` when the work is a backend API, a Flutter app or containers
- to secure a project: `tiger-security`, whose hack comes before the first stage
- to simplify: `tiger-simplify`, `tiger-refactoring` and `tiger-performance`
- to record: `tiger-planning`, `tiger-memory`, and `ste80-humanizer` for every word a person reads

The rule that sets the size holds here too: build what the user asked for and picked, nothing more. Anything you think would help is an idea, offered with what it helps and what it adds, and built only when the user picks it.

## The stages

Each stage ends with a question to the user. Use your question tool when you have one, otherwise ask and end your turn. Never run two stages in one turn.

1. **Understand.** Load `tiger-decision-tree` and `tiger-grill`, and `tiger-system-design` for a new system. A request to secure, hack or pentest the project starts with "Hack" in `tiger-security`: reading the code and the infrastructure, the tools and the attacks that only read change nothing and run without asking, while starting a throwaway stack for attacks that write is asked like a step. Each patch is then a step, as its "Patch" says, and the attack is run again after the last one. Show each finding in plain words, worst first, with what an attacker could do with it. The fixes are what the stages below build. Read what the request touches: `docs/agent/` when it exists, starting with the memory router `docs/agent/memory.md` and the notes it routes to for what the request touches, then the code and the tests near the change. Reading needs no permission. Say the goal in one sentence. Draw the code's tree of what the request touches, then the decision tree of the request, as `tiger-decision-tree` says, and explain them in two or three plain lines: "these are all the cases; the ones marked ? need you". Ask: "Is this what you mean?"
2. **Ask.** The open questions from the tree and the playbook in `tiger-grill`, one at a time, each with the answer you recommend and why. Then the ideas, once: "Add any of these?" The user may pick several or none.
3. **Design.** Load `tiger-design-principles` and `tiger-planning`. What will exist afterwards, shown before any code. For a new system: the sketch, the options with doing nothing among them, and your recommendation, as `tiger-system-design` says. For a change: the types and their fields, and each new function with its inputs and output, in the layer where it belongs. Explain each choice in one sentence. Ask: "Build it this way?"
4. **Plan the changes.** Before any code, show the whole plan, so the user knows what will happen to the codebase and never gets lost in it:
   - **Every file** that will be created, changed or deleted, grouped by layer. For each one: what the file is for, what changes in it in detail (each type with its fields, each function with its signature and what it does in plain words, each route, setting, migration and test, and what is removed), and the steps that touch it.
   - **A Mermaid graph** of those files and the files they call, with each one marked new, changed or deleted, so the user sees where the change sits in the codebase.
   - **The steps**, numbered, each a few words and the file it touches: "1. test: a time in the past is refused (`tests/booking.rs`)". Tests come before the code they prove.
   Ask: "Go with this plan?" The user may reorder, cut, add or change any of it. The plan stays the map until the work is done.
5. **Build.** Load `tiger-code-quality`, `tiger-hexagonal`, `tiger-verification`, `tiger-logging` and `tiger-security`, and `tiger-fullstack` for a backend API, a Flutter app or containers. Step by step, as "Each step" below says.
6. **Check.** Run the project's formatter check, linter, type check, tests and architecture check, as `tiger-verification` says. These change nothing, so run them without asking. Show what each printed in a line. A red one becomes the next step, shown and asked like any other.
7. **Simplify.** Load `tiger-simplify`, `tiger-refactoring` and `tiger-performance`. Why: code is read far more often than it is written, so the goal is code someone new reads once and understands, with nothing hidden and no wasted work. Go over what was built with `tiger-simplify`, the same rules the simplifier agent uses in `/vibe`: cut what is not needed, make plain what is left, take out the wasted work. Time the main work first and show the number. Each move is a step like any other: what changes, why it reads easier or runs faster, and the test that shows nothing else changed. Test moves come first, then code moves with the tests unchanged. Time it again at the end and show both numbers. "Nothing to do" is a fine answer: say why in a line.
8. **Review.** Ask whether the user wants a second pair of eyes: a `tiger-reviewer` that did not see the work, given only the spec or the request and the commit range, as `/vibe` does, started in the foreground and waited for. Show its findings in plain words, and each fix the user wants becomes a step.
9. **Record.** Load `tiger-planning` and `tiger-memory`. When the project has `docs/agent/`, show the lines you would change in `behavior.md` and the version page, and the memory notes you would add, change or supersede, each a file in the folder of its kind with its line in the router `docs/agent/memory.md`. When `memory.md` still holds facts instead of routes, moving them into notes comes first, as "An old memory.md" in `tiger-memory` says, and is shown too. as "Close a version" in `tiger-planning` says, and write them on a yes. Then offer a commit: show the files and the message, `type(scope): summary`, and ask. Never push.

A small change runs through the stages quickly: a short tree, a question or none, one line of design, two or three steps. Never skip a stage. Say "nothing to ask here" and move on.

## Each step

A step is one small piece: one test, one function, one type, one route, one setting. At most about 15 lines. When the user says "line by line", a step is one line until they say otherwise. When they say "bigger steps", a step is a whole function with its test.

1. **Show it**: first where you are in the plan, in one line: "Step 3 of 9, `src/domain/booking.rs`: the rule that refuses a past time. Done: 1, 2. Next: the route." Then the exact code, with the file and where it goes, as a diff or the new block.
2. **Teach it**, as "Teach as you go" says: what it does, the idea behind it, and the other way and why not. Two to four plain sentences.
3. **Ask**:
   - **Write it**, recommended when you are sure
   - **Change it**: the user says how. Show the new version and ask again
   - **Explain more**: how it works, part by part, then ask again
   - **Skip**: nothing is written. Go on
   - **I'll write it**: the user writes it. Read it, say first what is right in it, then plainly whether it works and why, and suggest a fix only when it is wrong
4. **Write** exactly what was shown, and nothing else. Never change other code in passing.
5. **Prove it**: run the test or check that covers this step and show what it printed. A test written before its code must fail first. Show that failure and say what it proves.
6. **Show the next step.**

## Always

- A yes covers one step, never the next.
- Never touch a file the plan does not name. When one turns out to be needed, add it to the plan first, with what will change in it and why, and ask.
- Installing a package, a migration, a `git` command that writes, starting a server: each is shown and asked like a step.
- When the user's way breaks one of the skills' rules, say which rule and why, once, then do it their way.
- When a test fails, show the failure, say what you think is wrong, and propose the fix as the next step. Never fix it unasked.
- A question from the user is answered, and nothing is written as part of the answer.
- The user can say "take over" at any point. List the answers, the ideas picked and the design so far, and tell them to run `/vibe` with the request and that list, so the agents start from it.

## Finish

When the user says done, or the steps run out, say in plain words:

- what was built, file by file, set beside the plan: what was planned and done, what changed from the plan and why, and what was cut
- what the last checks printed
- what is still open, and the ideas the user did not pick
- **what you learned**: each idea used in this work, one line each, with the file where it can be seen, such as "a test written first: `tests/test_words.py`, it failed before the code existed"
