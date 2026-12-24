---
name: tiger-security
description: Security in one skill, for any language and infrastructure - build every part with its walls, hack the project like an insider who has read every line, and patch every hole at its cause. Use when building anything that takes input, signs people in, stores data or is reached over a network, when asked to secure, harden, hack, pentest or scan, when handed `Attack:` or `Patch:`, and when reviewing for security.
---

# Security

An attacker needs one hole. We have to close all of them. This skill does the three parts of that: **build** every part with its walls, **hack** the whole thing the way an insider would, and **patch** every hole the hack proves.

The bar is OWASP ASVS 5.0 level 2 for every web app, and level 3 for anything that handles money, health data or admin powers.

Four ideas run through all of it:

- **Deny by default.** Nothing is reachable, readable or allowed until a rule says so. A new route, table, role, port or bucket starts closed.
- **Fail closed.** When a check fails, throws or cannot run, the answer is no.
- **More than one wall.** The edge checks, the use case checks, the database checks again, and the network allows only what is needed. One forgotten line is a bug, not a breach.
- **Least privilege.** Every user, program, database role, container, service account and key gets only what it needs, and nothing it might need one day.

## What to open

This file is what every task needs. The rest is in this skill's folder, one file for each kind of work. Open the ones for what you touch in your first turn, together with the code. They hold the exact values, statements and headers, so never write those from memory.

| You build, change or check | Open |
|---|---|
| a route, a page, a cookie, an upload, a webhook, a URL that is fetched | `network.md` |
| sign-in, sessions, a table or a store with users' data, money, roles, personal data | `data.md` |
| an image, compose, the proxy, the cloud, the pipeline, alerts | `infrastructure.md` |
| you were handed `Attack:`, or asked to hack, pentest or scan | `hack.md`, and the files above for what the project has |
| you were handed `Patch:` | `patch.md`, and the files above for what the project has |

## Think like the attacker

Before an entry point is built, ask what someone who wants in would try on it:

- Who calls it without signing in, and who calls it as someone else?
- What happens with another user's id, a role field in the body, or a step skipped?
- What happens sent a thousand times, twenty times at once, or again later?
- What happens with hostile input in every field: too long, the wrong type, a script, a query, a path?
- What does an error give away?

Each answer is a leaf of the decision tree (`tiger-decision-tree`), with the answer the program gives, and a row in the tests.

## What applies

The walls come from what the program exposes, not from how big it is. They are not features, not extras and never a question. An answer that lets typed text run, or lets someone read, change or use up more than they should, is not offered and not recommended: the safe one is built and goes under `Decided for you`, also when no row below names the case. Whatever the request builds is built with the walls of its rows below, in the same task, and nothing from a row the program does not have. A command line tool that reads the user's own files gets the first row only.

A wall around the whole program, such as the request limits, the time limits or the headers, comes with a new program. An existing program that lacks one does not get it inside another request: the planner offers it first under `Ideas`, with what could happen without it, and `/vibe security` adds every wall that is missing. What the request itself builds still gets its own: its input checks, its owner check, its audit records.

| The program | Gets |
|---|---|
| any program | Every program |
| reachable over a network | and On a network |
| has users with data of their own | and Users and their data |
| handles money, roles or personal data | and Money, roles and personal data |
| runs on infrastructure we define | and Infrastructure |
| runs in production with users | and Watching |

## The checklist

Every task and every patch ends with each wall of the program's rows in place, each with a test that makes its attack. The values are the defaults: they are settings the spec may change, and none of them waits for a question.

| Row | Walls |
|---|---|
| Every program | input parsed into named types at the edge · no query, command, path or template built from input · text a person typed made harmless for whatever opens it next: a page, a link, a header, a log line, XML, and a CSV or spreadsheet cell, where one that starts with `=`, `+`, `-` or `@` gets a `'` in front · no secret in the code, an image, the history or a log · Argon2id, the operating system's random source, constant-time compares · the lockfile committed, versions pinned, no known high hole · no seeded account, default password, debug switch or sample data in what ships |
| On a network | one sign-in layer before every route, with paths normalized first · 120 requests a minute per signed-in user and 60 per address · sign-in 5 a minute per account name and 20 per address, with a doubling wait after 10 failures · a body over 1 MB answered 413 · a largest page for a list that has pages · a client silent for 10 seconds cut off, every request done within 30 seconds, every outgoing call with a timeout · TLS 1.2 and up · the headers · no CORS · `HttpOnly; Secure; SameSite=Lax` cookies · no stack trace in an answer · redirects to our own paths only · a user's URL fetched only from the list · webhooks signed · uploads checked · `security.txt` |
| Users and their data | one answer in one time for an unknown account and a wrong password · reset tokens single-use, 30 minutes · sessions kept on the server and stored hashed, a new id at sign-in, a sign-out route that ends it, 30 minutes idle and 12 hours in all, all ended by a password change · the three walls: 401 and 403 at the edge, the owner check in the use case, the store's own wall · request types that name the fields a caller may write · the audit trail |
| Money, roles and personal data | a second factor for admins · prices and roles from the server · check-then-act in one statement, uniqueness as a unique index · idempotency keys · sensitive columns encrypted |
| Infrastructure | containers not root, read-only, no capabilities, nothing of the host · only the proxy's port open, internal services private, outbound only where needed · cloud permissions named, never `*` · storage private and encrypted, state remote and locked · the pipeline pinned, each job with only the permissions it uses, no secrets for forks · the proxy serving only what it should |
| Watching | alerts on what an attack looks like · a runbook with a command for each move |

**A wall is attack surface too.** What a wall keeps per caller or per input, such as a limiter's counts, the sessions or a cache, is bounded: keyed by an id or a fixed-size digest, never by raw input, with a cap on its size and old entries dropped. Input that reaches a wall is checked for length first.

## Attack your own work

Before a task or a patch is committed, attack what it built. When it is reached over a network or stores users' data, open `attack.md` and use its tables, for what you touched: for each route, input and table, the attacks of its categories, and for each wall you added, the attack on that wall itself, such as a thousand sign-ins with 1 MB names against a new limiter, the old session after sign-out, or a client that sends half a request and goes silent. Each one runs as a test, or as a request against a running copy. A hole you find is fixed before the commit, never left for the review.

Then prove that each wall is held by a test. Stage your files, take one wall out of the code, such as the owner from the query of the list, the size limit or the hash of a token, run the tests that touch it, and put the file back with `git checkout -- <file>`. Do that for each wall in one command. The tests stay green without the wall: nobody would notice when it goes, so add the row that goes red.

## Every program

- Input from outside is parsed into a named type at the edge and refused there when it does not fit: a request, a file, an argument, a message, another API's answer. Inside, only the type is used.
- Never build a query, a command, a path, a template or code out of input:
  - SQL takes bound parameters only. A table or column name a user picks comes from a fixed list.
  - A program is started with a list of arguments, never through a shell: `Command::new("convert").arg(path)`.
  - A path from input is joined to a fixed folder, resolved, and refused when it lands outside it.
  - No `eval`. Untrusted bytes are read as JSON into a typed struct, never with a language's own object format. XML parsers have external entities off.
- Secrets come from the environment or a secret store, as `tiger-configuration` says. Never in the code, the repository, an image, a log, an error or a URL. A leaked secret is revoked first, then rotated, then removed from history.
- Crypto comes from the platform's library, never written by hand. Passwords are hashed with Argon2id. Tokens come from the operating system's random source, at least 128 bits. A secret is compared in constant time. Every connection that leaves the machine uses TLS, with the certificate checked.
- Dependencies: the lockfile is committed, versions are pinned, images are pinned by digest, and a new dependency is one that is maintained and widely used. A known high or critical hole in a dependency the code uses is fixed before the release.
- Debug switches, test accounts, default passwords and sample data never reach production. The first admin is made by a one-off command, with the password from the secret store.

## Smells

| The smell | The fix |
|---|---|
| a query glued together from strings | bound parameters |
| a secret in the code, an image, a URL or a log | the environment or the secret store |
| MD5 or SHA-1 for passwords, a weak random for tokens, crypto written by hand | Argon2id, the operating system's random source, the platform's library |
| a command line built from input | a list of arguments |
| `verify=False`, `danger_accept_invalid_certs` | the certificate checked |
| a patch that blocks the one payload tried | the wall at the cause |

## Prove it

- Every wall has a test that makes the attack and shows it fails, at the lowest layer that proves it.
- Row-level security has an adapter test against the real database, connected as the program's role, with two users: with B named, a `SELECT` with no `WHERE` returns none of A's rows, an `UPDATE` and a `DELETE` of A's row change nothing, and an `INSERT` with A's `owner_id` is refused. With nobody named, nothing comes back. Every other store has the same two-user test against its real engine or emulator.
- The hostile rows from "Input from outside" in `tiger-verification` run against every entry point.
- The whole project is hacked and patched until a round finds nothing `high` or `medium`, before a first release and whenever asked.
