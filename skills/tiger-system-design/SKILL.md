---
name: tiger-system-design
description: Designing a system the way a principal engineer does. Architecture is the shape of the system plus the reasons for it. Find the real goal and the one quality that matters most, say the limits out loud, sketch it, weigh at least two options including doing nothing, and record the decision with what it gives up and when to look again. Start from the simplest shape that meets the need - one deployable in modules, one Postgres, plain HTTP calls, containers, one region - and move off it only on a measured trigger. Covers the qualities and their price, sync versus async, data, cloud, resilience, security, delivery, observability, splitting services, and the smells of each. Use when designing a new system, a new service, or a change to how the parts fit together, and when reviewing such a design.
---

# System design

Architecture is the shape of the system plus the reasons for that shape. A decision is architectural when it makes the system much easier or harder to build, ship or change later: the database, where a boundary runs, sync or async, how it is deployed. Everything else is code, and the other skills cover it.

The best design is the simplest one that meets the stated priorities inside the limits, with no consequence nobody can accept. A part that is not needed now is not designed now. It gets a trigger that says when it would be.

## The design loop

For every architectural decision, small or large:

1. **Restate.** Say in one sentence what the user can do afterwards that they cannot do now. Do not design yet.
2. **Ask the user.** Ask why until you reach the real goal: a deadline, a customer, a cost, a rule. Then get the qualities that matter, as numbers, and the limits. These are questions for the user, never your guess: go through the playbook in `tiger-grill`, round by round, one question at a time, each with the answer you recommend. The recommended answer is the line from "Start here" below, so a user who agrees builds the simplest system that works. Skip only what the docs, the code or an earlier answer already settle. Write the result as two lines in the spec:
   - `Optimizing for: <the one or two qualities that win>`
   - `Not optimizing for: <what is given up on purpose, and what that costs>`
3. **Sketch.** A few named boxes and arrows, at the level of things that run: the app, the backend, the database, each outside system. Every box has a name and a kind. Every arrow says what it carries and how: `app → backend: HTTPS, JSON`. Draw it inside a code block, like the decision tree.
4. **Options.** For each box that needs a choice, at least two real options. One of them is always the simplest that could work, and doing nothing is always considered. Each option is judged against the two lines from step 2, not against what is fashionable.
5. **Decide and record.** Write what was chosen, why, what it gives up, and the trigger that would make you look again. See "Record the decision".

A choice that is easy to undo, a two-way door, takes the cheapest option and moves on. A choice that is hard to undo, such as a data format, a public contract or a second database, is a question for the user.

## Start here

The defaults for a new system. Each line holds until its trigger is measured, or the user names it.

| Part | Start with | Move off it only when |
|---|---|---|
| Shape | one deployable, in modules, hexagonal inside (`tiger-hexagonal`) | see "Splitting a service" |
| Data | one Postgres. JSON columns for fields that vary, `pgvector` for embeddings. Normalized, with constraints and native types | a measured limit the user names, such as a write rate one Postgres cannot take |
| Calls between parts | a plain synchronous HTTP call | see "Sync or async" |
| Work that can wait | a row in a Postgres job table, picked up by a worker | the job table is measured too slow, or many independent consumers exist today |
| Running it | one container image per service, compose on this machine, the same images in the cloud through Terraform (`tiger-fullstack`, `tiger-terraform`) | — |
| Database hosting | a managed Postgres with point-in-time backups | — |
| Compute | containers on a managed platform | a virtual machine only to lift an old system as it is. Functions only for spiky traffic, a schedule or a queue consumer. An orchestrator such as Kubernetes only when many services need one |
| Uptime | 99.9%, in one region with more than one zone | the user picks a higher target and accepts its price |
| Data loss and recovery | at most an hour of data lost, back within a few hours, from the managed database's backups | the user picks less and accepts its price |
| Speed | most answers under 300 ms, from the right query and index | then, in this order and each only when measured: change the shape for one named query, one cache, read replicas, sharding |
| Freshness | always current: no cache, no replica | a measured need for speed, and the user accepts data that is a stated number of seconds old |
| Sign-in | an identity provider and the flows in `tiger-fullstack` | — |
| Secrets | the environment, filled by the platform's secret store (`tiger-configuration`) | a secrets manager with rotation, when the user names compliance |

## The qualities and their price

Never guess which quality wins. Ask, offer the trade, and let the user choose. For a bug or an implied task, state the plan and its cost, and get a yes.

| Quality | Ask for it as | What it costs |
|---|---|---|
| availability | how bad is five minutes down? Which target: 99.9% (about 9 hours down a year) or 99.99% (about 1 hour)? | each extra nine costs far more than the last: more zones, failover, people on call |
| data loss and recovery | how much data may be lost (RPO), and how long may it be down after a disaster (RTO)? | both near zero cost a multiple of both near an hour |
| speed | how fast must it answer for most users, in milliseconds? Under 100 feels instant, under 300 is fine, over 1000 needs work | below 50 ms costs far more than 800 ms |
| freshness | may a reader see data a few seconds or minutes old? | "always current" rules out caches and replicas for that data |
| scale | how many users and requests today, and in a year? What if it grows ten times? | building for internet scale when the need is 500 people is a failure, not caution |
| security and integrity | which data is personal, money or health? Which rules apply? | these are never dialed down to save time |
| change | how long will it live, and how many people will work on it? | — |

In a split network you choose between answering and being exact. Decide it per feature: a balance or stock is exact, a like count may lag.

## Sync or async

Start synchronous. Go async only for a reason that is true today:

- the work is slow, such as a language model, a large export or a third party. Answer `202` with a way to see the result, never hold the request open.
- the action must still succeed when the part it reaches is down.
- several independent parts react to the same fact today, not one day.
- a measured spike the synchronous path cannot take.

Then:

- A **command** asks one part for one outcome: `ShipOrder`. An **event** states a fact for anyone: `OrderPlaced`, in the past tense, immutable, with an id, a schema version, the trace id and the time it happened. It carries no logic and only the fields a reader cannot look up.
- Delivery is at least once. Every consumer is idempotent: it remembers the ids it handled.
- Order holds only within one key, such as the order id.
- Acknowledge after the work is done. Retries are a setting of the queue, three to five with backoff, then a dead-letter queue that someone watches. Never retry forever.
- Saving and publishing are one step through an outbox table, never two writes that can half succeed.
- The user sees a "processing" state while the work runs, never an empty screen.
- Use the managed queue of the platform before running a broker yourself.

A chain of synchronous calls between services, each waiting on the next, is a distributed monolith: the network's costs and none of the independence.

## Resilience

Failure is normal once a call leaves the process.

- Every outside call has a connect timeout and a read timeout, from measured numbers or the target, never guessed (`tiger-performance`).
- Retry only what can succeed next time: a timeout, a `503`. A `400`, `401` or `403` fails at once. Retries back off with jitter, use the client's or the platform's setting, and a retried write carries an idempotency key (`tiger-fullstack`).
- A circuit breaker, from a library, only where a dead part can stall threads or connections. It opens after a run of failures and lets one call through after a cool-down.
- A fallback, such as a default list or a flat shipping fee, only one the user approved. It changes what users see and sometimes what they pay.
- Retries and fallbacks live at the edge, in the adapter or its library, never inside a business rule.
- Replication is not a backup: a bad delete is copied too. Backups are separate, and a restore has been run at least once.

## Security

- Deny by default and grant the least that works: a database user that cannot drop tables, a worker that takes no traffic in, no wildcard permission (`tiger-terraform`).
- Layers: the network, a gateway that limits and checks, the identity on every request, the application's own checks, and the data encrypted in transit and at rest. No single layer is trusted alone.
- Sign-in comes from an identity provider and a vetted library, never home-made crypto. The backend checks who may do what on every request. A hidden button is not a check.
- Go through the sketch with STRIDE before building: who could pretend to be someone (spoofing), change data (tampering), deny what they did (repudiation), read what they should not (information disclosure), stop it (denial of service), or gain rights (elevation). Each answer becomes a line in the spec or a question.
- Dependencies are pinned and scanned. A service mesh, zero trust inside the network and a vault are for compliance or many teams, not a first version.

## Delivery and running it

- Build one image per commit, tagged with the commit, and promote that same image everywhere. Nobody changes a running server by hand.
- A schema change that old code must survive is expand, migrate, contract: add the new column, move the data and write both, then drop the old one once nothing reads it.
- Know how to go back before going forward: the previous image, and a schema the previous image can still read.
- Blue-green, canary releases and feature flags only when the user asks for that safety. A flag has an owner and a removal date.
- A service with users reports the four signals: how long requests take, how many there are, how many fail, and how full it is (connections, memory, queue depth). Logs and the audit trail carry a trace id set once at the edge (`tiger-logging`). Tracing across services when there is more than one service.
- A health check tests what the service needs, such as the database, not only that it answers.

## Splitting a service

One deployable in modules is the default, and the modules' boundaries are kept by the architecture check. Split a module into its own service only on one of these, measured:

- teams block each other on one codebase, which starts at dozens of engineers, not five;
- one part needs very different scaling or hardware, such as a GPU;
- one part needs another language;
- a rule demands isolation, such as card payments.

A new service owns its data. Two services never share a database. Move one module at a time behind the same route, never a rewrite in one go.

## Record the decision

Record a decision only when it is significant, onerous to undo, or surprising. Too many records hide the ones that matter.

- While the version is open, it is a line under Decisions in the spec.
- At close it becomes a `decision` note in the memory graph, as `tiger-memory` says: what was chosen, why, what it gives up, and `Look again when: <trigger>`. A later decision that changes it supersedes it.
- The trigger is a number or an event, such as `orders pass 1000 a minute` or `a second team joins`, never "later".
- A decision the user made against advice records the risk they accepted.

## Smells

| You see | Do this |
|---|---|
| a part added "just in case", or a design for any database or any cloud | delete it. Write the trigger that would bring it back |
| "we will make it fast later" with no number | get the number now, or write that speed is not a goal |
| a second database with no measured limit behind it | keep it in Postgres |
| one table of key, attribute and value for the main records | real tables and columns. That shape is only for settings that truly vary |
| "schema-less" to avoid deciding the schema | decide it. The schema moved into the code, not away |
| services that share a database, or call each other in a chain | one deployable, or a service that owns its data and talks by events |
| microservices for a team that fits in one room | one deployable in modules |
| an outside call with no timeout, or a retry with no backoff or idempotency key | a timeout, backoff with jitter, a key |
| a cache before anyone measured, or two caches in a row | measure, then one cache with a stated staleness |
| a session, an upload or a temp file on the server's own disk | the database or the storage service: any server can be replaced |
| a change made by hand on a running server | an image, or a Terraform change, reviewed |
| a queue for work nobody waits for and that is fast anyway | a plain call |
| a fallback nobody approved | ask the user what should happen |
| code reused in a place it was never tested for, or left running "for convenience" | test it for the new place, or remove it |
| a box without a kind, or an arrow without what it carries | name both |
| a decision with no reason or trigger written down | record it, or it was not decided |
