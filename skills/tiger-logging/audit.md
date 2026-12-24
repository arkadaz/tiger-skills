# The audit trail

## What is audited

| Audit this | Result |
|---|---|
| a record that people care about created, changed or deleted | `done` |
| a sign-in, a sign-out, a failed sign-in, a password, key or second-factor change | `done` or `refused` |
| an action refused: 403, and 404 for an id that finds nothing, because it may be someone else's record | `refused` |
| a role or permission given or taken away | `done` |
| money moving: a charge, a refund, a payout | `done`, `refused` or `failed` |
| data exported or downloaded in bulk | `done` |
| a setting changed by an operator | `done` |
| an admin or support person acting as a user | with `on_behalf_of` |

## What each record holds

| Field | Holds |
|---|---|
| `at` | when, UTC, from the database |
| `actor_id` | who: a user id, or the job's or service's name |
| `on_behalf_of` | whose account. Only in a program where someone can act as another user. Otherwise there is no such column |
| `action` | what, as a fixed name in the past tense: `order_cancelled`, `role_granted` |
| `target_id` | to which thing. What kind of thing it is, the action's name says |
| `result` | `done`, `refused` or `failed` |
| `reason` | for `refused` and `failed`: the rule or the error, by name |
| `changes` | the fields that changed, each with its old and new value: `{"status": ["PAID", "CANCELLED"]}`. A secret or personal data shows only as changed: `{"email": "changed"}` |
| `client` | which app and its version. Only when more than one app calls the program. Otherwise there is no such column. The caller's address only when the spec allows it, because it is personal data in many countries |
| `trace_id` | ties it to the log lines of the same request |

## How it is kept

- It is written in the same transaction as the change it records. Both land or neither does.
- The use case builds the record, because it knows who asked, what, and how it ended, and hands it to the same port call that saves the change. The adapter writes both in one transaction. Business rules still do not log.
- A refused or failed attempt changes nothing, so its record is written on its own, after the refusal.
- Append only. The program connects as a role that may insert and read the table but does not own it, so it can never update or delete a row. Nothing in the code edits it. A correction is a new record.
- Never sampled, never behind a log level, never switched off by a setting.
- Ids, not contents. A record never holds a whole row, a secret or a personal value. That also makes it safe to keep after a person is erased: their id then points to nothing.
- It can be read the two ways people ask: everything that happened to one thing, and everything one actor did.

One line for each record. The actor, the action, the target and the trace id are the same however the action ends, so they are put together once, and the ending is added:

```rust
let event = call.event(Action::TodoDeleted, todo_id);
if !store.delete(call.user_id, todo_id, &event.done())? {
    store.record(&event.refused("no_such_todo"))?;
    return Err(NoSuchTodo);
}
```

`call` is what the edge knows about the request: who asks, and the trace id. A record written out field by field in every use case is the same eight lines again and again, and one of them ends up different.

In Postgres, with migrations run by the owner role and the program connected as `app`:

```sql
CREATE TABLE audit_events (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  at           timestamptz NOT NULL DEFAULT now(),
  actor_id     text NOT NULL,
  action       text NOT NULL,
  target_id    text NOT NULL,
  result       text NOT NULL CHECK (result IN ('done', 'refused', 'failed')),
  reason       text,
  changes      jsonb,
  trace_id     text NOT NULL
);
CREATE INDEX audit_events_target ON audit_events (target_id, at);
CREATE INDEX audit_events_actor ON audit_events (actor_id, at);
GRANT SELECT, INSERT ON audit_events TO app;
```

A database without roles, such as SQLite, holds it with triggers instead, made with the table:

```sql
CREATE TRIGGER audit_events_no_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit trail is append only'); END;
CREATE TRIGGER audit_events_no_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit trail is append only'); END;
```

When the spec asks for proof that nobody with database rights edited it, as for money, health or a regulator, the records are also copied to write-once storage.
