# Data that belongs to someone

For sign-in, sessions, a table or a store with users' data, money, roles and personal data.

## Users and their data

- **Sign-in** goes through an identity provider with the OAuth 2.0 code flow and PKCE, as `tiger-fullstack` says, with `state` checked and the `redirect_uri` matched exactly. A password is stored by us only when the spec asks for it: Argon2id, at least 15 characters when it is the only factor (NIST SP 800-63B), checked against a list of breached passwords, and no rules about symbols or forced changes. A second factor or passkeys for every user is asked with the sign-in questions.
- **Nothing tells who has an account.** An unknown name and a wrong password get the same answer in the same time: the password check runs either way. In a program that sends email, sign-up and password reset answer "if the account exists, an email is on its way". In one that sends none, a sign-up with a taken name answers 409, behind the sign-up limit: a 201 that stored nothing would lie to the person who forgot they have an account. When the spec says that nobody may learn who has an account, as for health or money, the program needs email first: that is a question for the user.
- **Password reset** sends a random single-use token that is stored hashed and lasts 30 minutes. The link is built from the public address in the settings, never from the `Host` header. Using it ends every session of that account.
- **Sessions** are random ids kept on the server, stored hashed: signing out and changing a password end them at once. A new id at sign-in, and a sign-out route that ends it. A session ends after 30 minutes idle and 12 hours in all, both settings. A JWT only when the spec needs one: one fixed algorithm, the signature, `exp`, `iss` and `aud` all checked, a life of 15 minutes at most, and never `none`. A session never goes in a URL or in `localStorage`.
- **Changing an email, a password or a second factor** asks for the password again and tells the old email.
- **Three walls**, every one of them on every request:
  1. The edge: not signed in is 401. The role for the route is checked on the server, and a missing one is 403.
  2. The use case: every id in the request is checked against the caller. A record that is not theirs gets exactly the answer of one that does not exist, so nobody can probe for ids: 404, or for a DELETE the 204 of `tiger-fullstack`. The row policy hides whose record it is, so every id that finds nothing is written to the audit trail as `refused`.
  3. The store: row-level security in Postgres, or the strongest wall another store has, as "The same wall in every other store" says, so a query that forgot its filter still returns nothing of anyone else's.
- **What a request may write.** A request type names the fields a caller may set. An owner, a role or a price is never read from the body.
- **Ids** are random, such as a UUID, so nobody can list records by counting. That is not a wall: the three walls still hold.
- **The audit trail**, in a program that keeps one, records every change and every refused attempt, as `tiger-logging` says.

### Row-level security

Every table whose rows belong to a user, or to a team or tenant, gets a policy in the migration that creates it:

```sql
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes FORCE ROW LEVEL SECURITY;
CREATE POLICY notes_owner ON notes
  USING (owner_id = NULLIF(current_setting('app.user_id', true), '')::uuid)
  WITH CHECK (owner_id = NULLIF(current_setting('app.user_id', true), '')::uuid);
GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO app;
```

Each request runs its queries in one transaction that names the caller first:

```sql
BEGIN;
SELECT set_config('app.user_id', $1, true);
-- the request's queries, and its audit record
COMMIT;
```

- `true` keeps the setting inside this transaction, so a pooled connection never carries one user's id into the next request. Never a plain `SET`, and never `set_config(..., false)`.
- With no caller named, the policy matches no row. It fails closed.
- The repository's methods take the caller, and the adapter starts each transaction with it. The use case still checks the owner: the policy is the second wall, for the query that forgot.
- The program connects as its own role, `app`, which owns no table, is not a superuser and has no `BYPASSRLS`: an owner, a superuser and `BYPASSRLS` all skip the policies. Migrations run as the owner. `FORCE` holds the policy for an owner that is not a superuser too, but nothing holds it for a superuser. Each migration grants `app` only what it needs on each table it creates.
- A table every user may read, such as a product list, gets a read policy for everyone, and writes only for the role that edits it.
- Rows shared by a team or a tenant: the same shape, on `tenant_id`, named the same way.
- A job that must touch every user's rows connects as its own role, named for the job, with its own policy, and every change it makes is audited.
### The same wall in every other store

Row-level security means the store itself refuses another user's data, so a query that forgot the owner, or a query an attacker got through, still returns nothing of anyone else's. Every store gets the strongest form of that wall it has:

| Store | The wall in the store |
|---|---|
| Postgres | row-level security, as above |
| SQLite, MySQL, MariaDB | none of their own: the repository below is the wall, and a tenant gets its own database file or schema when the spec has tenants |
| MongoDB | a tenant gets its own database and a database user limited to it (`readWrite` on that database only). Server-side JavaScript off (`security.javascriptEnabled: false`) |
| DynamoDB | the owner is the partition key, and the program's IAM role may touch only the caller's items: a `dynamodb:LeadingKeys` condition matched to the caller's id, passed as a session tag (`${aws:PrincipalTag/user_id}`) or as the user's own identity |
| Firestore, Firebase | Security Rules, deny all first: `allow read, update, delete: if request.auth.uid == resource.data.owner_id;` and `allow create: if request.auth.uid == request.resource.data.owner_id;`. The Admin SDK skips the rules, so a backend that uses it keeps the repository below as its wall |
| Redis, Valkey | keys start with the owner or tenant, built from the caller and never from input. A tenant gets an ACL user limited to its keys (`~tenant:42:*`). `FLUSHALL`, `CONFIG` and `KEYS` are off for the program's user |
| Elasticsearch, OpenSearch | document-level security: a role whose query filters on the owner, or a filtered alias per tenant |
| Object storage (S3, GCS, Azure Blob) | the bucket is private. Each file lives under its owner's prefix, and the program hands out a short-lived signed URL only after the owner check |
| Cassandra, ScyllaDB | the owner is part of the partition key, so no query can be written without it |

And in every store, whatever it has of its own:

- **One repository owns the client.** Only the adapter for that store imports its client library, and the architecture check fails when any other file does. Every method takes the caller and puts the owner into the query, the key or the filter itself, so there is no way to ask without it.
- **Input is never the query.** A filter, a key or a path is built from typed values, never from request JSON passed through. `$where`, `$regex`, `$ne` and the rest of a store's operators never come from the request.
- **The program's credentials reach only what it uses:** its own database, tables, key pattern, indexes or bucket prefix, and nothing administrative.
- **The test with two users** runs against the real store: a local container, or the emulator for Firestore. With B as the caller, none of A's data comes back, and A's records cannot be changed.

## Money, roles and personal data

- Admin and support accounts sign in with a second factor: passkeys or TOTP.
- A role lives on the server and is read on every request, never trusted from the client. Taking a role away ends that user's sessions.
- A price, a total or a discount is worked out on the server from stored data, never taken from the request.
- A check-then-act on a balance, a stock count, a coupon, a quota or an invite is one statement or one locked row: `UPDATE accounts SET balance_cents = balance_cents - $1 WHERE id = $2 AND balance_cents >= $1`, and zero rows changed means refused. Something unique, such as one account per email, is a unique index, not a check before the insert.
- An action that must not happen twice takes an idempotency key, as `tiger-fullstack` says.
- Personal data: only what the spec needs is collected. A column that hurts when it leaks, such as a national id or health data, is encrypted by the program with a key from the secret store. Exports of personal data are limited and audited.
- Backups are encrypted, and one is restored to prove it works.

## Smells

| The smell | The fix |
|---|---|
| request JSON passed to a NoSQL store as the filter | a filter built from typed values, with the owner in it |
| a store client used outside its one repository | only the adapter imports it, and the architecture check says so |
| Firestore rules that allow everything, or a backend on the Admin SDK with no owner filter | deny all first, then rules per owner, and the repository wall |
| a record's owner checked only by the screen | the use case, and the policy under it |
| `SET app.user_id` on a pooled connection | `set_config(..., true)` inside the request's transaction |
| the program connected as the tables' owner or a superuser | its own role, which owns nothing and has no `BYPASSRLS` |
| "no such user" next to "wrong password" | one answer, in the same time |
| a reset link built from the `Host` header, or one that works twice | the public address from the settings, a single-use token |
| a session that still works after sign-out or a password change | sessions kept on the server and ended |
| a price, an owner or a role read from the request body | worked out or read on the server |
| a check of a balance or a quota, then a separate write | one conditional statement |
| a check that an email is free, then an insert | a unique index |
