---
name: tiger-decision-tree
description: Find every case of a request before anything is built, and draw it as a tree a person can inspect. List the conditions a rule depends on, branch on every answer each can have including the edges, and follow every path to its result. A path whose result nobody has stated is a question for the user. The drawn tree is shown to the user, becomes the Cases section of the spec, and its leaves become the rows of the tests. And draw the code as it is - a tree for every function that decides something, with every hidden branch (errors passed on, panics, default arms, awaits between a check and its action), assembled into one Mermaid graph of the whole app - the big picture of every entry point first, then a graph per entry point and per function - kept in docs/agent/tree.md, each leaf marked with the test that runs it, no test, or the logic bug it shows - so gaps, missing checks, races and wrong results show before anyone asks. Use at the start of every request that changes behavior, when mapping a project, before changing a function, when finding the cause of a bug, when interviewing the user, when writing a spec or tests, and when reviewing whether every case is covered.
---

# Decision tree

Edge cases are not thought up. They are derived. A request names the normal case; the bugs live in the cases nobody mentioned. The tree finds them before any code exists, while a question still costs one sentence.

It is always drawn. A person must be able to look at it and see every case, which ones were decided for them, and which ones are still open.

## Build it

1. **Conditions.** Write what the result depends on: each input, each piece of stored state, who is asking, and what the outside world may do.
2. **Answers.** Under each condition, write every answer it can have, edges included:

| For a | Always include |
|---|---|
| number | below the limit, on the limit, above it, zero, negative |
| text | empty, only spaces, very long, other letters and symbols |
| list | none, one, many, a duplicate |
| value that may be missing | present, missing |
| state | every state it can be in, also the ones the request did not mention |
| who is asking | allowed, not allowed, not signed in |
| outside system | answers, answers slowly, fails, answers twice |
| time | before, exactly at, after |

3. **Draw.** One level per condition, one branch per answer, and every path followed to a leaf.
4. **Results.** At each leaf, write the result and where it came from.
5. **Cut.** Keep only what this request can change. A condition that plays no part in it is left out, not drawn. A single branch that cannot happen stays, marked so, with the reason.
6. **Keep only what our code decides.** Where the language, a library or the platform already does the plain thing, such as the text's encoding, a byte order mark, a closed pipe or a slow network, the branch is not drawn. The plain behavior stands, and nothing is built or tested for it. Draw it only when the request names it, or when you ran it and the plain behavior is wrong.

## Keep it easy to inspect

The drawing is for a person to check in a minute. A tree nobody can read finds nothing.

- Draw only what this request changes. Everything that stays as it is today is one closing line under the tree: `unchanged: paging, the empty result, the caller's own list`.
- A leaf fits on one line of about a hundred characters. The result is a few exact words. The full rule, with its example, goes in the spec under Behavior.
- Past about twenty leaves, draw one tree per rule, each with its own heading.
- Under the drawing, list the open leaves as numbered questions, each with the answer you recommend. Then list the `[default]` leaves in one line, so the user sees what was decided for them without hunting.

## How to draw it

Inside a code block, with these lines, so it reads the same in a chat, a terminal and a file:

```
page size?
├─ below 1 ................ refused, the size in the message      [request]
├─ 1 to 100
│  └─ items?
│     ├─ none ............. 0 pages                               [code]
│     ├─ an exact multiple  items divided by size                 [code]
│     └─ not a multiple ... one page more                         [code]
├─ above 100 .............. refused, the size in the message      [request]
└─ not a whole number ..... ? OPEN                                [ask]
```

- A condition is a question and ends with `?`.
- A branch is one answer to it.
- A leaf is the answer, then the exact result, then where the result came from, in brackets.
- The most important condition is at the top.
- When the top condition is itself `? OPEN`, draw the tree under its recommended answer, put a line under the drawing that says so, and redraw it once that answer is in. Never leave the tree without a drawing.
- Non-ASCII labels (Thai, Chinese, emoji) make the dotted leaders drift. Count characters, not bytes, and pad the leader so the result column starts at the same character in every row. Where that is not possible, shorten the label rather than let the columns break.

| Mark | Means |
|---|---|
| `[request]` | the user said so |
| `[code]` `[docs]` | the project already does or says this |
| `[docs v2]` | answered in an earlier version, by the docs or by the user |
| `[user]` | the user answered a question about it |
| `[default]` | you chose it. The user must be able to see every one of these. |
| `? OPEN  [ask]` | nobody has answered. It is a question. |
| `x cannot happen: <why>` | cut, with the reason |

## An open leaf is a question

It is closed in one of three ways, in this order:

1. The living docs, the code or the tests already answer it, including an answer the user gave in an earlier version. Use that, and mark it `[code]`, or `[docs v<N>]` with the version the answer came from. A question the user already answered is never asked again. When this request would change that answer, it is asked once more, with the earlier answer shown.
2. It changes what gets built, or it is on the "Always ask" list of `tiger-grill`. It is a question for the user, asked as that skill says, and marked `[user]` once answered.
3. It is cheap to change later and the user will not notice it. Choose the safe result that needs the least code and mark it `[default]`. A default never adds a part the request did not ask for: no option, setting or check of its own.

Never close a leaf silently. A tree with no `? OPEN` left is finished.

## Trees from the code

The request's tree says what should happen. The code's trees say what does happen. Drawn side by side, every difference is a bug or a question, and every leaf that no test runs is a gap.

The code's trees are drawn from the code as it is, so they add nothing to build, and they are drawn in full: every branch the code has. Rules 5 and 6 of "Build it" cut the request's tree only.

### A function's tree

For each function that decides something:

1. **Conditions**, in the order the code checks them: each `if`, `match` arm, guard and early return, a loop that may run zero times, and every hidden branch: an error passed on with `?` or thrown, an `unwrap` or an index that can panic, a default `_` arm, a callee that can fail, and an `await`, a call or a second query between a check and the action it guards. A setting, a feature switch or the environment the code reads is a condition too, named as the setting is: `TRUST_PROXY_HOPS ≥ 1?`.
2. **Leaves**: what the function returns, changes, sends or records on that path, with the `file:line` that decides it.
3. **Calls**: a call to another function that decides something is a node, `→ may_add_note`, and that function's tree is drawn once, under its own heading.

### The app's tree

Assembled from the function trees into one graph of the whole app, drawn in Mermaid so it renders as a picture on GitHub, GitLab and in editors. Paths join where they share a function: the sign-in check drawn once, with every route that uses it pointing into it.

- **The big picture comes first:** one `flowchart LR` with a `subgraph` per area, every entry point in it (each route with its method, each screen action, each command, each job and each message consumer), its main decisions and its outcomes, and the shared functions they pass through.
- **Then one `flowchart TD` per entry point**, in full: the edge's checks (signed in, allowed, input valid), then the use case's, then each function it calls, to every outcome. An outcome is what the caller gets, such as the status and the body, the screen or the exit code, and what changed: the rows, the audit record, the message sent.
- **Then one `flowchart TD` per function** that decides something, which the entry point graphs point to.
- **Then the settings graph:** every setting, feature switch and environment value as a hexagon, inside the component that reads it, saying when it is read (at startup, or on each request) and its default, with a dotted edge to each decision it changes, and what happens when it is missing or wrong.
- **Every graph groups its nodes by component**, one `subgraph` each, such as the proxy, the edge, the use case, the domain, the store and each outside system, so it shows where each decision is made.
- It lives in `docs/agent/tree.md`. Past about 150 nodes in one graph, split it by area into `docs/agent/tree/<area>.md`, with the big picture kept in `tree.md`.

There are two versions, drawn and redrawn together:

| | `docs/agent/tree.md` | `docs/human/tree.md` |
|---|---|---|
| for | agents, and the reviewer and the attacker | a developer who wants to understand the system |
| graphs | the big picture, one per entry point, one per function, the settings | the big picture, then one per thing a person does, such as "write a note" or "sign in", then what each setting changes, such as "behind a proxy, the limit counts the visitor's address, not the proxy's" |
| words | exact: the route, the `file:line`, the test, every hidden branch | plain words in the user's language, as `ste80-humanizer` says: the question the app asks, and what the person sees |
| marks | `tested`, `gap`, `bug`, `dead` | only `bug`, with one line on what goes wrong for the person |

The human one is drawn from the agent one, never on its own, so the two never disagree.

```mermaid
flowchart TD
  entry(["POST /notes"]) --> signed{"signed in?<br/>http.rs:41"}
  signed -- no --> r401["401<br/>test: add_note_needs_session"]:::tested
  signed -- yes --> owner{"owner_id in the body?"}
  owner -- yes --> stolen["stored under that owner<br/>! anyone writes into another account<br/>no test"]:::bug
  owner -- no --> may{"may_add_note:<br/>fewer than 3 notes, or admin?"}
  may -- no --> r403["403 free plan<br/>test: free_plan_allows_three_notes"]:::tested
  may -- yes --> r201["201, the note stored<br/>! race: an await between count and insert<br/>no test"]:::bug
  classDef tested fill:#e6f4ea,stroke:#1e7e34
  classDef gap fill:#fff,stroke:#999,stroke-dasharray:5 5
  classDef bug fill:#fdecea,stroke:#c62828,color:#b71c1c
  classDef dead fill:#eee,stroke:#bbb,color:#888
```

How to draw it:

- An entry point is a stadium `(["..."])`. A condition is a diamond `{"...?"}`. An outcome is a box `["..."]`. Every edge from a condition carries its answer: `-- yes -->`.
- Every label is in double quotes, with `<br/>` between its lines and `#quot;` for a quote inside it. Node ids are short words with no spaces.
- Each outcome names its test, `no test`, or the bug, and takes the class that says so.
- A function that decides something and is used from more than one place is one node with its own graph, not drawn again inside each caller.

The settings graph, for one setting:

```mermaid
flowchart LR
  subgraph proxy["proxy"]
    xff["sets X-Forwarded-For"]
  end
  subgraph edge["edge"]
    hops{{"TRUST_PROXY_HOPS<br/>read at startup · default 0<br/>not a whole number: refuses to start"}}
    caller{"which address<br/>is the caller?"}
  end
  subgraph limiter["rate limiter"]
    over{"over 60 a minute<br/>for that address?"}
  end
  hops -.-> caller
  caller -- "0" --> socket["the address of the connection"]
  caller -- "1 or more" --> header["X-Forwarded-For,<br/>that many hops back"]
  xff --> header
  socket --> over
  header --> over
  over -- yes --> r429["429 with Retry-After"]
  over -- no --> next["on to the route"]
```

| Mark on a code tree | Class | Means |
|---|---|---|
| `test: <name>` | `tested` | the test that runs this path |
| `no test` | `gap` | nothing runs this path: a gap |
| `! <what is wrong>` | `bug` | a logic bug: the result breaks the spec, the docs, a sibling path or a rule |
| `x unreachable: <why>` | `dead` | no input reaches it: dead code |

### What the drawing shows

| Look for | It is |
|---|---|
| a leaf with no test | a gap: a row for the test of that function |
| a leaf whose result differs from the request's tree, `behavior.md` or the spec | a bug, or a question when nobody said which is right |
| two paths to the same situation with different results, such as a missing record and someone else's record | a bug: one of them is wrong or gives something away |
| a check on one path that its sibling lacks, such as the role check on `/admin` but not on `/admin/` | a bug |
| a check made after the action it guards, or on a value before it is decoded or normalized | a bug |
| a check and its action with an `await`, a call or a second query between them | a race |
| a state or an enum value that falls into a default arm without a decision | a missing case: a question |
| a path that panics, never ends, or ends without an answer | a bug |
| a branch no input can reach | dead code, to delete |

## Where the tree goes

- **To the user**, in the chat, when it is first drawn and again when it is finished. It is what they look at to say yes.
- **Into the spec**, as its Cases section, exactly as drawn.
- **Into the tests**: each leaf is one row of one table-driven test. A leaf is not a separate test.
- **Into the version's page for people**, when the version closes, so the cases can still be inspected after the spec is gone.
- **Again, from scratch, by the reviewer**, from the request alone. A leaf missing from the spec or from the tests is a finding.

The code's trees:

- **Into `docs/agent/tree.md`**, drawn whole the first time a project is mapped, and redrawn from the code for every entry point and function a version changes, when it closes.
- **Before a request's tree:** read the code's trees of the entry points the request touches, so the request's tree starts from what the code really does. Its unchanged leaves are marked `[code]`.
- **Before a change to a function:** its tree before, and its tree after. A leaf that moved without the task asking for it is a bug.
- **Into a bug fix:** the leaf where the result goes wrong is where the cause is, and its siblings are where the same bug may hide.
- **By the reviewer**, for every function the change touched, drawn from the code as built and set beside the spec's Cases.
- **By the attacker** in `tiger-security`, which follows every input along these paths.
