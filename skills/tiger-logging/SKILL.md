---
name: tiger-logging
description: Logging and the audit trail the way a principal engineer does them, in any language, so that anything that happened can be traced afterwards. Two records - the log, one structured event per thing the program did, at the edge, at the right level, for the person finding out what went wrong; and the audit trail, one record per change and per refused attempt, saying who did what to which thing, when, from where and with what result, written in the same transaction as the change, never edited, never switched off. One trace id ties every line, record, call and job of a request together and is handed back to the user, so a screenshot or a support ticket leads to all of it. An error line holds enough to rebuild the case - what failed, for which thing, the inputs and the decision that led there, the version. Never a secret or personal data. Each with its smell and its fix. Use when writing or reviewing code that handles requests, jobs, errors, sign-ins, permissions, money or changes to stored data, or calls to other systems, and whenever a log line or an audit record is added.
---

# Logging and the audit trail

A record is written for someone who was not there. At three in the morning, an engineer who has never seen this code must find out what broke. A month later, someone asks who changed this order, why their payment was refused, or whether anyone else read their data. The answer must be in the records, not in anyone's memory.

The program keeps two records:

| | The log | The audit trail |
|---|---|---|
| answers | what did the program do, and what went wrong | who did what to which thing, when, and with what result |
| holds | requests, jobs, outside calls, errors, timings | changes to stored data, sign-ins, refused attempts, permissions, money, exports |
| lives | standard output, collected by the platform | a table in the program's own database |
| kept | days to weeks | as long as the spec says. With no answer, the program never deletes it |
| may be lost | a line now and then, and info lines may be sampled | never: a change without its record cannot happen |
| tested | no, apart from "no secret here" | yes, like any behavior |

A program that stores data people change, or has users who sign in, keeps both. A script, a command line tool or a batch job with no users keeps the log only.

## One trace id for everything

- The edge gives each request a trace id when it comes in: the one in the W3C `traceparent` header when a caller we trust sent one, otherwise a new one. Use the framework's request-id middleware, or OpenTelemetry once there is more than one service. Never a home-made id scheme.
- Every log line and every audit record of that request carries it as `trace_id`.
- It travels on: in the `traceparent` header of every outgoing call, and inside every message put on a queue and every job started, so the job's lines carry the id of the request that started it.
- It goes back to the caller: every error the user sees carries it, as `traceId` in the error body (`tiger-fullstack`), so a screenshot or a support ticket leads to every line and record.

## Every line carries

Set once where the logger is built and on each request at the edge, never typed by hand at each call:

| Field | Value |
|---|---|
| `time` | when it happened, UTC, RFC 3339 with milliseconds |
| `level` | as under Levels |
| `event` | a fixed name, such as `order_paid` |
| `service` | which program wrote it |
| `version` | the build's commit, so a line points to the exact code |
| `trace_id` | as above |
| `actor_id` | who asked, once the edge knows: a user id, or the job's or service's name when no person did |

In production each line is one JSON object, so it can be searched by any field:

```json
{"time":"2026-12-07T09:30:00.123Z","level":"info","event":"order_paid","service":"backend","version":"3f9c2e1","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","actor_id":"usr_c77","order_id":"ord_8f21","amount_cents":1999,"duration_ms":42}
```

## What to log

| Log this | With |
|---|---|
| the program starting and stopping | the version, and the settings that matter, never their secret values |
| each request or job, once, when it ends | what it was, the outcome, the status, how long it took |
| each call to another system that fails or is slow | which system, which operation, the status it answered, the attempt number, how long it took |
| each decision that refuses or changes the normal path | the rule that decided, and the values it decided on |
| each error, once | the kind, the message, the chain of causes, the stack trace, and the ids that explain it |

Do not log every step of the code, a value the next line logs again, or "entering" and "leaving" a function.

## An error line rebuilds the case

Someone who reads only the error line, and the lines with its `trace_id`, must be able to say what happened and run it again:

- what failed: the error's kind, its message and every cause under it, and the stack trace
- for which thing: the ids of everything involved, never their contents
- why that path: the inputs that decided it, as the two or three fields that matter, and the rule that decided
- which code: `version` on the line
- what was tried: for an outside call, the attempt number and what came back

```json
{"level":"error","event":"payment_failed","trace_id":"4bf9...","actor_id":"usr_c77","order_id":"ord_8f21","provider":"stripe","status":502,"attempt":3,"duration_ms":10012,"error":"upstream timed out","cause":"connection reset by peer","version":"3f9c2e1"}
```

A refusal by a business rule is a value, not a log line inside the rule. The rule returns the decision with its reason, such as `Refused { reason: OverCreditLimit { limit_cents: 50000, asked_cents: 72000 } }`, and the edge logs it, and writes it to the audit trail.

## The audit trail

### What is audited

| Audit this | Result |
|---|---|
| a record that people care about created, changed or deleted | `done` |
| a sign-in, a sign-out, a failed sign-in, a password, key or second-factor change | `done` or `refused` |
| an action refused: 403, and 404 for a record that belongs to someone else | `refused` |
| a role or permission given or taken away | `done` |
| money moving: a charge, a refund, a payout | `done`, `refused` or `failed` |
| data exported or downloaded in bulk | `done` |
| a setting changed by an operator | `done` |
| an admin or support person acting as a user | with `on_behalf_of` |

### What each record holds

| Field | Holds |
|---|---|
| `at` | when, UTC, from the database |
| `actor_id` | who: a user id, or the job's or service's name |
| `on_behalf_of` | whose account, when someone acts as a user. Otherwise empty |
| `action` | what, as a fixed name in the past tense: `order_cancelled`, `role_granted` |
| `target_type`, `target_id` | to which thing |
| `result` | `done`, `refused` or `failed` |
| `reason` | for `refused` and `failed`: the rule or the error, by name |
| `changes` | the fields that changed, each with its old and new value: `{"status": ["PAID", "CANCELLED"]}`. A secret or personal data shows only as changed: `{"email": "changed"}` |
| `client` | which app and its version. The caller's address only when the spec allows it, because it is personal data in many countries |
| `trace_id` | ties it to the log lines of the same request |

### How it is kept

- It is written in the same transaction as the change it records. Both land or neither does.
- The use case builds the record, because it knows who asked, what, and how it ended, and hands it to the same port call that saves the change. The adapter writes both in one transaction. Business rules still do not log.
- A refused or failed attempt changes nothing, so its record is written on its own, after the refusal.
- Append only. The program connects as a role that may insert and read the table but does not own it, so it can never update or delete a row. Nothing in the code edits it. A correction is a new record.
- Never sampled, never behind a log level, never switched off by a setting.
- Ids, not contents. A record never holds a whole row, a secret or a personal value. That also makes it safe to keep after a person is erased: their id then points to nothing.
- It can be read the two ways people ask: everything that happened to one thing, and everything one actor did.

In Postgres, with migrations run by the owner role and the program connected as `app`:

```sql
CREATE TABLE audit_events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  at           timestamptz NOT NULL DEFAULT now(),
  actor_id     text NOT NULL,
  on_behalf_of text,
  action       text NOT NULL,
  target_type  text NOT NULL,
  target_id    text NOT NULL,
  result       text NOT NULL CHECK (result IN ('done', 'refused', 'failed')),
  reason       text,
  changes      jsonb,
  client       text,
  trace_id     text NOT NULL
);
CREATE INDEX audit_events_target ON audit_events (target_type, target_id, at);
CREATE INDEX audit_events_actor ON audit_events (actor_id, at);
GRANT SELECT, INSERT ON audit_events TO app;
```

A database without roles, such as SQLite, holds it with triggers instead, made with the table:

```sql
CREATE TRIGGER audit_events_no_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit trail is append only'); END;
CREATE TRIGGER audit_events_no_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit trail is append only'); END;
```

When the spec asks for proof that nobody with database rights edited it, as for money, health or a regulator, the records are also copied to write-once storage.

## How to write a line

- A fixed event name and named fields, never a sentence glued together from values. The name never changes; the fields carry what varies. The structured logger escapes what a user typed, so a newline in their input cannot forge a line.
- The same field name for the same thing everywhere: `order_id` is never `orderId` in one place and `id` in another.
- The unit in the name: `duration_ms`, `size_bytes`, `amount_cents`.
- Ids, not contents. Log `order_id`, not the order.

## Levels

| Level | Means | Example |
|---|---|---|
| error | something is broken and a person must act | the database refused the write |
| warning | it worked, but not the normal way, and it matters if it repeats | a retry was needed, a fallback was used, a caller hit the rate limit |
| info | normal events worth a record | request finished, order paid, job done |
| debug | detail for the developer, switched off in production | the query that was built |

A user sending bad input is not an error. It is normal, and logged as info at most. The audit trail has no level: it is always written.

## Where

- At the edge: where requests come in, where calls go out, and where an error is finally handled. Business rules do not log. They return a value or an error, and the edge logs it.
- An error is logged once, at the place that handles it. Never log an error and pass it on: it will be logged again above, and one failure turns into five lines.
- The logger is set up once, where the program starts. Use the logging library the project already has, or the standard one. Never a home-made logger, and never plain printing.
- The log goes to standard output, and the platform collects it. No log files of your own.

## Never

- A password, a token, a key, a session id or a card number, in a log line or an audit record.
- Personal data: names, emails, addresses, phone numbers, unless the spec says this field may be kept.
- A whole request, response or record. Its id and the two or three fields that matter.
- A line inside a loop that runs thousands of times. Log the total once after it.
- Work to build a message that will not be written. Pass the values and let the logger decide.
- Sampling, dropping or rate limiting error lines or audit records.
- Local time, or a time without its offset.

## Smells

| The smell | The fix |
|---|---|
| a sentence built by joining text and values | an event name with fields |
| the same error in the log five times | log it once, where it is handled |
| every request logged at error because the user typed something wrong | info, with the reason |
| a line nobody could act on | delete it |
| a log line in a business rule | return the fact with its reason, and log it at the edge |
| lines of one request that cannot be tied together | the trace id on every line, set once at the edge |
| a job whose lines do not lead back to the request that started it | the trace id inside the message that starts the job |
| an error the user sees with nothing to quote to support | `traceId` in every error body |
| "something went wrong" | which thing, to what, with which ids, and the cause |
| an error line without the stack trace or the cause under it | log the whole chain, once |
| a change to stored data with no audit record | the record, written in the same transaction |
| the audit record written after the commit, in a separate step | the same transaction, so neither lands alone |
| an `UPDATE` or `DELETE` on the audit table, or the program owning it | insert and read only, for a role that does not own it |
| a refused attempt that leaves no trace | a `refused` record with its reason |
| an audit record with the whole row, a secret or a personal value | ids, field names, and "changed" for what must not be kept |
| plain printing left in the code | the logger, or delete it |

## Prove it

- Make one request fail on purpose and read the log. One error line must say what failed, for which thing, and why.
- Follow the trail: take the `traceId` from that failed answer and search the log of every service and the audit trail for it. The lines and the records must tell the whole story in order, including the job it started.
- Audit records are behavior, so they are tested at the use case, against its in-memory port: a change writes one record with the actor, the action, the target and `done`; a refused action writes a `refused` record and changes nothing; a failure in the middle leaves neither the change nor its record.
- An adapter test against the real database, connected as the program's role: an `UPDATE` and a `DELETE` on the audit table are refused.
- Search the log and the audit trail of a normal run for a secret and for personal data. Neither may appear.
- A log line is not asserted in tests, except this: a path that must never log a secret has a test proving it does not.
