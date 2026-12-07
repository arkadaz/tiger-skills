# Tree

How the app decides, path by path, drawn from the code as "Trees from the code" in `tiger-decision-tree` says, in Mermaid. Redrawn for every entry point and function a version changes. Each outcome names the test that runs it, `no test`, or the bug.

## The big picture

```mermaid
flowchart LR
  {{one subgraph per area: every entry point, its main decisions and outcomes, and the shared functions they pass through}}
```

## {{METHOD /path, a screen action, a command, a job or a consumer}}

```mermaid
flowchart TD
  {{from the edge's checks to what the caller gets and what changed}}
```

## Settings

```mermaid
flowchart LR
  {{each setting as a hexagon in the subgraph of the component that reads it: when it is read, its default, what happens when it is wrong; a dotted edge to each decision it changes}}
```

## Functions

### {{function}} — {{file}}

```mermaid
flowchart TD
  {{its conditions in the order the code checks them, and every hidden branch}}
```

```mermaid
flowchart TD
  classDef tested fill:#e6f4ea,stroke:#1e7e34
  classDef gap fill:#fff,stroke:#999,stroke-dasharray:5 5
  classDef bug fill:#fdecea,stroke:#c62828,color:#b71c1c
  classDef dead fill:#eee,stroke:#bbb,color:#888
```
