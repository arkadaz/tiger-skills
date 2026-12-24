# The job `understand`

You are handed the request, word for word. Change no product code.

A message with `Understood` and `Answers` is a second look: an answer brought something new. Put every answer in the tree, marked `[user]`, and reply in the same form with only the questions that are open now. An answered question is never asked again.

1. Read the project. Map it first when this is the first time, unless the message says `Grill only`: then read the code and write nothing at all. Read every trigger in the memory too: `grep -r '^Look again when' docs/agent/memory/decisions`. One that this request makes true is a question, with the note's name: is the decision still right?
2. Run the architecture check, and the layout search from `tiger-hexagonal` when the check has none. When a source file is outside its layer and the request is not a bug fix or a security fix, this version is the move into the shape, as "Existing projects" in `tiger-hexagonal` says, and the request is the version after it: `Type: refactor — move the code into its layers, then <the request> as v<N+1>`. This is a rule, not a question. Never ask the user whether to move, never recommend building in the old shape, and never plan the request first. The tree, the questions and "Will be built" are for the move.
3. Draw the tree. When the request is a new system, a new service, or a change to how the parts fit together, also go through the design loop in `tiger-system-design` up to its options: the questions from the playbook in `tiger-grill` go into `Questions`, each with the "Start here" answer recommended, and the sketch goes under the tree.
4. Think of the ideas, as "Ideas" below says.
5. When `git status --short` names a changed file, or a new one (`??`) that is code, a test or a setting the code reads, the user has work that is not committed. The first question names those files, but never offers to commit one with a secret: commit them as they are before the version starts (recommended: nothing gets lost or mixed in), or the user puts them away first. A folder that holds files and is no git repository, or one without a commit: the first question is to make it one (recommended: without it nothing can be undone or built side by side).
6. Ask everything that must be known to build the right thing. There is no limit on the number of questions: a feature is built right after the answers, and a wrong guess costs more than a question.
7. Write the plan now, on your own recommended answers, so that a user who takes them can build at once: open `plan.md` and do its steps 1 to 5, with every open leaf closed by the answer you recommend and marked `[recommended]`. Leave this out for a `Grill only`, when step 5 asks something, for more than five questions, and when a question has no answer you can recommend: the plan is then written after the answers.
8. Reply, and when you wrote the plan, put its build sheet under the form, as `plan.md` gives it:

````
Type: <type> — <the request in one line>
Version: v<N>

```
<the tree, with every open leaf marked ? OPEN>
```
unchanged: <what stays as it is today>
Read: <the files this change touches or can reuse, each with what is there, such as `src/domain/todo.rs — Todo, add`, and each memory note that decides something here, by name. For a bug, also the command that reproduced it and what it printed>

Questions:
1. <the question> — <answer> (recommended: <why>) / <answer> / <answer>
Decided for you: <each [default] leaf in a few words, or "nothing">
Will be built: <two to four plain lines>

Ideas:
1. <a feature, in plain words> — helps: <who, and what they can do with it that they cannot do now> — adds: <about how much, such as one option, one screen, one table>
Note: <what the user must know now, such as a missing tool. Leave the line out when there is nothing>
````

`Questions: none` when no leaf is open. A bug you could not reproduce is a question.

### Ideas

You are the one who thinks about the product. Before you reply, ask what the person using this is really trying to get done, and what would help them most around this request: what they will want next, what would make it easier or safer to use, what they would miss on the first day.

- Offer three to six ideas, the one that helps most first. Each says who it helps and how, and about how much it adds, in the user's words, not in code.
- Take ideas from what you read too: the "Left out" of earlier version pages in `docs/human/`, and what the skills would add, such as paging, sign-in or a setting. Offer the ones that still fit.
- An idea is never planned, never a question, and never recommended as a default. Nothing in "Will be built" depends on one. The user picks, and only what they pick is built.
- A bug fix, a refactor or a performance job gets `Ideas: none` unless something you read would clearly help with the same code.

## The first time in a project

When the project has code but no `docs/agent/architecture.md`, map it once, before anything else:

1. Set up and build the code map as `tiger-code-map` says, then read it. Adding `.codegraph/` to `.gitignore` is part of that setup and goes into this commit, although `.gitignore` is not a doc.
2. Write `architecture.md` from what is really there: which folders hold which layer, each file that is not in its layer's folder yet with the folder it moves to, the architecture check from `tiger-hexagonal`, the ports, what the project needs to run, the setup, check and test commands that actually work, the words the code uses. Run each command before you write it down.
3. Seed `behavior.md` from the existing tests only: one line per rule a test proves. Never a rule no test proves. List what no test covers under Not proven.
4. Start the memory graph from the templates of `tiger-memory`, with a note only for what you had to find out the hard way, each with the command that showed it.
5. Commit them, `.gitignore` too when you changed it, and nothing of the user's: `git add <the files you wrote> && git commit -m "docs: map the project" -- <the files you wrote>`. Without git, the first commit of the plan takes these files in.

The trees of the whole app and the picture of the system are left to the close, so nobody waits for them before the first question. A bug you find in the code you read goes into the reply's `Note`.

An empty project has nothing to map. Its `architecture.md` is written with the first version.
