# The app's graph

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

The marks and their classes are in the table under "A function's tree" in `SKILL.md`.
