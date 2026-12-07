---
name: tiger-security
description: Security in one skill, in any language and on any infrastructure - build it safe, hack it like an insider who has read every line, and patch every hole. Build - the bar of OWASP ASVS 5.0 level 2 (level 3 for money, health or admin), deny by default, more than one wall, least privilege, fail closed, and the walls each program gets from what it exposes - input parsed at the edge, nothing built from input, secrets outside the code, sign-in on every route, rate limits, size and time limits, TLS, the security headers, no CORS, safe cookies, no open redirects, signed webhooks, the same answer for an unknown account, safe resets, server sessions, Postgres row-level security under the use case's owner check and the same wall in every other store (MongoDB, DynamoDB, Firestore, Redis, Elasticsearch, object storage), a database role that owns nothing, prices and roles from the server, check-then-act in one statement, hardened containers, least-privilege cloud, alerts and a runbook. Hack - white box and never tired - read the code and the infrastructure first (Terraform, images, compose, proxy, CI, roles, secrets), follow every input from where it enters to every place it is used, write down each place a check is missing, weak or in the wrong spot, prove each one with a real request against a throwaway copy, cover every category of the OWASP testing guide, try to get around every patch, chain small holes into big ones. Every task and patch fills one checklist of walls with fixed defaults and attacks its own work before the commit, so the review confirms instead of finding. Patch - every finding fixed test-first at its cause, everywhere the same hole is, the whole checklist completed, then one attack round to confirm. Use when building anything that takes input, signs people in, stores data or is reachable over a network, when asked to secure, harden, hack, pentest or scan a project, when handed `Attack:` or `Patch:`, and when reviewing a change for security.
---

# Security

An attacker needs one hole. We have to close all of them. This skill does the three parts of that: **build** every part with its walls, **hack** the whole thing the way an insider would, and **patch** every hole the hack proves, again and again, until a round of attacks finds nothing.

The bar is OWASP ASVS 5.0 level 2 for every web app, and level 3 for anything that handles money, health data or admin powers.

Four ideas run through all of it:

- **Deny by default.** Nothing is reachable, readable or allowed until a rule says so. A new route, table, role, port or bucket starts closed.
- **Fail closed.** When a check fails, throws or cannot run, the answer is no.
- **More than one wall.** The edge checks, the use case checks, the database checks again, and the network allows only what is needed. One forgotten line is a bug, not a breach.
- **Least privilege.** Every user, program, database role, container, service account and key gets only what it needs, and nothing it might need one day.

# Build

## Think like the attacker

Before an entry point is built, ask what someone who wants in would try on it:

- Who calls it without signing in, and who calls it as someone else?
- What happens with another user's id, a role field in the body, or a step skipped?
- What happens sent a thousand times, twenty times at once, or again later?
- What happens with hostile input in every field: too long, the wrong type, a script, a query, a path?
- What does an error give away?

Each answer is a leaf of the decision tree (`tiger-decision-tree`), with the answer the program gives, and a row in the tests.

## What applies

The walls come from what the program exposes, not from how big it is. They are not features and not extras: whatever the request builds is built with the walls of its rows below, in the same task, and nothing from a row the program does not have. A command line tool that reads the user's own files gets the first row only.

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
| Every program | input parsed into named types at the edge · no query, command, path or template built from input · no secret in the code, an image, the history or a log · Argon2id, the operating system's random source, constant-time compares · the lockfile committed, versions pinned, no known high hole · no seeded account, default password, debug switch or sample data in what ships |
| On a network | one sign-in layer before every route, with paths normalized first · 120 requests a minute per signed-in user and 60 per address · sign-in 5 a minute per account name and 20 per address, with a doubling wait after 10 failures · a body over 1 MB answered 413 · a largest page · a client silent for 10 seconds cut off, every request done within 30 seconds, every outgoing call with a timeout · TLS 1.2 and up · the headers · no CORS · `HttpOnly; Secure; SameSite=Lax` cookies · no stack trace in an answer · redirects to our own paths only · a user's URL fetched only from the list · webhooks signed · uploads checked · `security.txt` |
| Users and their data | one answer in one time for an unknown account and a wrong password · reset tokens single-use, 30 minutes · sessions kept on the server and stored hashed, a new id at sign-in, a sign-out route that ends it, 30 minutes idle and 12 hours in all, all ended by a password change · the three walls: 401 and 403 at the edge, the owner check in the use case, the store's own wall · request types that name the fields a caller may write · the audit trail |
| Money, roles and personal data | a second factor for admins · prices and roles from the server · check-then-act in one statement, uniqueness as a unique index · idempotency keys · sensitive columns encrypted |
| Infrastructure | containers not root, read-only, no capabilities, nothing of the host · only the proxy's port open, internal services private, outbound only where needed · cloud permissions named, never `*` · storage private and encrypted, state remote and locked · the pipeline pinned, each job with only the permissions it uses, no secrets for forks · the proxy serving only what it should |
| Watching | alerts on what an attack looks like · a runbook with a command for each move |

**A wall is attack surface too.** What a wall keeps per caller or per input, such as a limiter's counts, the sessions or a cache, is bounded: keyed by an id or a fixed-size digest, never by raw input, with a cap on its size and old entries dropped. Input that reaches a wall is checked for length first.

## Attack your own work

Before a task or a patch is committed, attack what it built, the way "Hack" below does, for what you touched: for each route, input and table, the attacks of its categories, and for each wall you added, the attack on that wall itself, such as a thousand sign-ins with 1 MB names against a new limiter, the old session after sign-out, or a client that sends half a request and goes silent. Each one runs as a test, or as a request against a running copy. A hole you find is fixed before the commit, never left for the review.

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

## On a network

- **Sign-in on every route.** One layer checks it for all routes, before any handler runs, so a new route is closed until the spec lists it as public. Not a line in each handler. Paths are normalized before that layer, so `/Admin`, `/admin/` and `/x/../admin` meet the same check. Only the methods a route defines are answered: no `TRACE`, and `X-HTTP-Method-Override` is ignored.
- **Rate limits.** Every caller is limited. The numbers are settings, with these defaults:

| Where | Limit, per caller | Over it |
|---|---|---|
| every route | 120 requests a minute for a signed-in user, 60 for an address without sign-in | 429 with `Retry-After` |
| sign-in, sign-up, password reset, checking a code | 5 a minute for each account name, 20 a minute for each address | 429. After 10 failures in a row on one account, each try waits twice as long as the last, up to 15 minutes. Never a lock that stays: it would let anyone lock anyone out |
| a flow that costs money or can be abused at volume: sending email or SMS, export, search, checkout | the number in the spec, asked when it is not there | 429 |

  - The caller is the user id when signed in, otherwise the client's address. Behind a proxy, the address comes from the header the proxy sets, and is trusted only because nothing but the proxy can reach the program. Otherwise anyone writes their own `X-Forwarded-For`.
  - One instance keeps the counts in memory, with the framework's limiter, such as `tower_governor` in axum. More than one instance keeps them where every instance sees them: the proxy in front, or a shared store.
  - The limiter's keys are bounded, as "A wall is attack surface too" says: an account name is checked for length before it is counted, and old keys are dropped.
  - A caller who hits a limit is logged as a warning, once a minute per caller.
- **Size and time limits.** A largest body (1 MB unless the spec says otherwise), answered with 413. A largest page. A client that sends nothing for 10 seconds is cut off, the headers included, and every request is done within 30 seconds. Every call that goes out has a timeout.
- **TLS** 1.2 and 1.3 only, ended at the proxy or the platform, with HTTP sent to HTTPS.
- **Headers** on every answer, set once at the proxy or in one layer:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains`, where TLS ends, and `preload` once every subdomain is HTTPS
  - `Content-Security-Policy`, as strict as the pages allow: `default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'` for pages we render, with `require-trusted-types-for 'script'` where their scripts allow it, loosened only for what a page proves it needs, as the Flutter app's in `tiger-fullstack`. `default-src 'none'; frame-ancestors 'none'` for an API
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`
  - `Permissions-Policy` that turns off every browser feature the app does not use: `camera=(), microphone=(), geolocation=()`
  - no `Server` version and no `X-Powered-By`
- **CORS.** None when the app is served from the program's own address. Otherwise an exact list of origins in the settings. Never `*` with credentials, never `null`, and never echoing back whatever `Origin` came.
- **Cookies** are `HttpOnly; Secure; SameSite=Lax`, with the `__Host-` prefix. A request that changes something is never a GET, and with a cookie session its `Origin` header is checked.
- **What goes out.** HTML is escaped by the template engine. User text is never inserted as HTML. No stack trace, SQL, file path or library version in an answer: the user gets the trace id, the log gets the rest. No source maps in production.
- **Redirects** go only to a path of our own or a host on a list in the settings. Never to an address taken from the request as it is.
- **Scripts from other hosts:** none unless needed. One that is needed is pinned with `integrity` (Subresource Integrity).
- **A URL a user gave** (a webhook target, a link preview, an import) is fetched only when its host is on a list in the settings. Its address is resolved and refused when it is private, loopback or link-local, such as `169.254.169.254`, after every redirect too.
- **Webhooks we receive** are signed with HMAC over the body and a timestamp. The signature is checked in constant time, and one older than 5 minutes is refused.
- **Uploads** have a largest size, are checked by their content, not their name, are stored outside anything served, under a new random name, and are never run. An image is re-encoded. An SVG or HTML file is served as a download, never as a page. An archive is unpacked with a limit on size and count, and refused when a path in it leaves its folder.
- **`/.well-known/security.txt`** (RFC 9116) names a contact, so someone who finds a hole can say so.

## Users and their data

- **Sign-in** goes through an identity provider with the OAuth 2.0 code flow and PKCE, as `tiger-fullstack` says, with `state` checked and the `redirect_uri` matched exactly. A password is stored by us only when the spec asks for it: Argon2id, at least 15 characters when it is the only factor (NIST SP 800-63B), checked against a list of breached passwords, and no rules about symbols or forced changes. A second factor or passkeys for every user is asked with the sign-in questions.
- **Nothing tells who has an account.** An unknown name and a wrong password get the same answer in the same time: the password check runs either way. Sign-up and password reset answer "if the account exists, an email is on its way".
- **Password reset** sends a random single-use token that is stored hashed and lasts 30 minutes. The link is built from the public address in the settings, never from the `Host` header. Using it ends every session of that account.
- **Sessions** are random ids kept on the server, stored hashed: signing out and changing a password end them at once. A new id at sign-in, and a sign-out route that ends it. A session ends after 30 minutes idle and 12 hours in all, both settings. A JWT only when the spec needs one: one fixed algorithm, the signature, `exp`, `iss` and `aud` all checked, a life of 15 minutes at most, and never `none`. A session never goes in a URL or in `localStorage`.
- **Changing an email, a password or a second factor** asks for the password again and tells the old email.
- **Three walls**, every one of them on every request:
  1. The edge: not signed in is 401. The role for the route is checked on the server, and a missing one is 403.
  2. The use case: every id in the request is checked against the caller. A record that is not theirs gets exactly the answer of one that does not exist, so nobody can probe for ids: 404, or for a DELETE the 204 of `tiger-fullstack`. It is written to the audit trail as `refused`.
  3. The store: row-level security in Postgres, or the strongest wall another store has, as "The same wall in every other store" says, so a query that forgot its filter still returns nothing of anyone else's.
- **What a request may write.** A request type names the fields a caller may set. An owner, a role or a price is never read from the body.
- **Ids** are random, such as a UUID, so nobody can list records by counting. That is not a wall: the three walls still hold.
- **The audit trail** records every change and every refused attempt, as `tiger-logging` says.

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

## Infrastructure

- **Containers** run as a user that is not root, with a read-only root filesystem, every capability dropped and `no-new-privileges`. Never `privileged`, never the host's network, never `docker.sock` or a host folder mounted. No secret in `ENV`, `ARG` or a layer. Only the proxy's port is published.
- **The network** allows only what is needed: the database, the cache and the internal services are reachable only from the services that use them, never from the internet. Outbound calls go only to the hosts the program needs, so a hole or a bad dependency cannot reach anywhere else. The cloud metadata address is not reachable from a container that does not need it, and where it is, only its token form (IMDSv2).
- **Cloud permissions** name each action and each resource: never `"*"`. Each service has its own identity. People sign in with a second factor and get admin rights only for the moment they need them.
- **Storage** is private and encrypted. A bucket or a database is never public. Terraform state is remote, encrypted and locked, as `tiger-terraform` says.
- **The pipeline** pins every action and image by its digest or commit, gives each job only the permissions it needs, and never hands a secret to a run started by a pull request from a fork.
- **The proxy** passes only the paths the program serves. A folder it serves cannot be left with `..`, and a static `location` and its `alias` both end with `/`.

## Watching

- Alerts, sent to a person, on what an attack looks like: a burst of 401, 403 or 429 from one caller, `refused` records in the audit trail, many sign-ins failing across accounts, an admin action, a change to cloud permissions, a scanner hit in the pipeline.
- A runbook with a command for each move made under attack, written and tried before it is needed: end every session of one user or of everyone, rotate each key, block an address or an account, and restore the database from a backup.

# Hack

When asked to secure, hack, pentest or scan a project, or handed `Attack:`, attack the whole project the way an insider would: someone who has read every line of the code and every file of its infrastructure, and who never gets tired. A hack is proof, not a checklist: every finding is a request or a command and what came back.

## Rules of engagement

- Only the project in front of you, run on this machine as a throwaway copy: its own stack, its own database, test accounts, removed afterwards. Never production, never a real cloud account, never a system the project does not own, never real user data.
- Infrastructure that lives in a cloud is attacked on paper and locally: from its files, from `terraform plan`, and from the same pieces run on this machine. Never applied, never reached.
- The project's code is not changed by the attack. A proof is a request, a command, or a test in a scratch copy.
- A 20 MB body, a client that stops sending, 200 requests in a minute and 20 requests at once prove a limit, not a denial of service: on the throwaway copy they are always run.
- A real secret found in the code, its history, an image or a log comes first in the report: it is revoked, then rotated, then removed from history.
- Never stop to ask. When a tool, a permission or a safety check stops a request, the finding still counts when the code shows it: mark it `from the code`, say what stopped the proof, write the attack as a test in a scratch copy instead, and go on with the rest. Whoever handed you the attack reads the report.

## 1. Read it like its author

Before any attack, read the project:

- **Every entry point**, from the router and the code that starts the program: each route and method, each command, each consumer of a queue, each webhook, each scheduled job, each file the program reads.
- **Each input's path**, drawn as the code's tree of its entry point ("Trees from the code" in `tiger-decision-tree`, and `docs/agent/tree.md` when it exists), from where it enters to every place it is used: a query, a command, a file path, a template, a redirect, a header, a call to another system, a write, an answer. Write down each check on the way, and where one is missing, weaker than its siblings, made on a different value than the one used (checked before it is decoded, normalized or joined), or made in one step and acted on in another.
- **The trust code**: the sign-in layer, the session and token code, the role checks, the owner checks, the crypto, the limits, the error handling, and the configuration and secrets.
- **The data**: the migrations, the roles the program connects as, the policies, the unique indexes.
- **The infrastructure**: Terraform, Dockerfiles, compose, the proxy's configuration, Kubernetes files, the CI pipeline, the network rules, the cloud permissions, where each secret lives, and which ports are open.
- **The history**: `git log -p` for secrets, keys and debug switches that were ever committed.
- **The dependencies**: the lockfiles, with the known holes of each version.

Then write the attack list: for each place that looks wrong, the guess in one line ("the role check compares the exact path, so `/admin/users/` skips it") and the request that would prove it. The code tells you where to aim. A guess is only a finding when the request proves it.

## 2. Run the tools that are there

Tools find leads faster than reading. Use each one that is on the machine, or that runs from its Docker image when Docker runs, and confirm every hit by hand. A tool that cannot run goes under `Not checked`, with why.

| Looks for | Tool |
|---|---|
| secrets in the code and its history | `gitleaks git --redact` |
| known holes in dependencies, any language | `osv-scanner scan source -r .`, and the language's own audit, such as `cargo audit` or `npm audit` |
| dangerous code, any language | `semgrep scan --config auto` |
| Dockerfiles, compose, Kubernetes, Terraform, images | `trivy config .`, `trivy image <image>`, `checkov -d .` |
| the running app | ZAP from `ghcr.io/zaproxy/zaproxy`: `zap-baseline.py`, then `zap-full-scan.py` and `zap-api-scan.py` against the throwaway copy |
| the API against its own contract | `schemathesis run <address>/api/v1/openapi.json --checks all` |
| known misconfigurations | `nuclei -u <address>` |
| TLS and open ports | `testssl.sh <host>:443`, `nmap -sV -p- <host>` |

## 3. Attack

Run every attack from the list of step 1 against the throwaway copy. Then go through every category below, against every entry point it applies to, so nothing is left out. The payloads are where to start: change them to fit what the code does, and when one is refused, try its variants: another encoding, another letter case, another method, another entry point that reaches the same code, another field, the same request twenty times at once.

### Sign-in and sessions

| Attack | A finding when |
|---|---|
| sign in with an unknown name, then with a known name and a wrong password; ask for a reset and a sign-up with a known email | the status, the body or the time differ (time: the median of 20 tries differs by more than 50 ms) |
| 30 wrong passwords on one account, then 30 more with a new `X-Forwarded-For` each time | no 429, or the new header resets the count |
| sign in, then compare the session before and after | the same session id |
| sign out, change the password, wait past the idle limit, then use the old session | it still works |
| use a reset link twice, after its time, the first of two, and ask for one with `Host: evil.example` | an old, used or late link works, or the link points at `evil.example` |
| a token with `"alg":"none"`, a changed payload such as `"role":"admin"`, the signature removed, an expired one, one signed with the public key as an HMAC secret, one made from a key found in the code | any of them is accepted |
| an OAuth sign-in with a changed `redirect_uri`, without `state`, or a code used twice | the sign-in completes |
| skip the second factor by calling the next endpoint, or try 1,000 codes | it lets you in, or nothing stops the tries |
| the session in the URL, in `localStorage`, or in a cookie without `HttpOnly`, `Secure` or `SameSite` | it is there |

### Access to what is not yours

| Attack | A finding when |
|---|---|
| as B, every method on every route that takes an id of A's: in the path, the query, the body, and nested ids such as `/orders/1/items/2` | A's data is shown or changed, or the answer differs from the one for an id that does not exist |
| as a plain user, every admin route and action | anything but 403 |
| `"role":"admin"`, `"owner_id":<A's id>`, `"price":0`, `"verified":true` added to a body | the field is stored |
| other methods on each route, `X-HTTP-Method-Override: DELETE`, and `/ADMIN`, `/admin/`, `/admin;x`, `/%61dmin`, `/api/v1/x/../admin`, `//admin` | it is reached without the check of the plain route |
| ids counted up and down from your own | other records are found |
| the store reached the way the app's clients can reach it: Firestore with B's sign-in, a bucket or file URL without signing, the cache or the database port | A's data comes back |

### Injection

Into every input: each path part, query parameter, header the code reads, cookie, JSON field and file name.

| Attack | A finding when |
|---|---|
| SQL: `'`, `' OR '1'='1`, `' AND SLEEP(5)-- -`, `'; SELECT pg_sleep(5)--`, `x' UNION SELECT ...--` shaped to the query the code builds | a database error, a different answer, rows of another table, or a 5 second delay |
| NoSQL: `{"$ne": null}`, `{"$gt": ""}`, `{"$regex": ".*"}`, `{"$where": "sleep(5000)"}` in a JSON field, and `[$ne]=x` in a query string | the filter is bypassed, or a 5 second delay |
| command: `;id`, `$(id)`, `` `id` ``, `&& whoami`, and a pipe into `id` | the command runs |
| path: `../../etc/passwd`, `..%2f..%2fetc%2fpasswd`, `....//....//etc/passwd`, `C:\Windows\win.ini`, an absolute path | a file outside the folder is read or written |
| template: `{{7*7}}`, `${7*7}`, `<%= 7*7 %>`, `#{7*7}` | `49` comes back |
| script: `<script>alert(1)</script>`, `"><img src=x onerror=alert(1)>`, `<svg onload=alert(1)>`, `javascript:alert(1)` in a link field, stored and then viewed | it comes back unescaped, or runs in a real browser (Playwright) |
| headers: `%0d%0aSet-Cookie:x=1` in a value that reaches a header, and a changed `Host` | a new header appears, or the host is used in a link |
| XML where XML is read: `<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]>` | the file comes back |
| odd input: a duplicate JSON key, `1e309`, `-1`, `null`, 10,000 nested arrays, `ＡＤＭＩＮ`, a long `aaaa…!` in a field checked by a regular expression | a 500, a hang, a time that grows with the length, or a check passed by the odd form |
| an export: `=1+1`, `=HYPERLINK("http://evil.example")` in a field that ends up in a CSV | written without a leading `'` |

### Limits

| Attack | A finding when |
|---|---|
| a 20 MB body on every route that takes one | anything but 413, or the program holds it all in memory |
| a client that sends a few bytes and stops | the connection is still open after 30 seconds |
| 200 requests in a minute on one route, signed in and not | no 429 |
| `limit=100000` on every list | more than the largest page comes back |

### Outside calls

| Attack | A finding when |
|---|---|
| a URL the program fetches, pointed at `http://169.254.169.254/latest/meta-data/`, `http://127.0.0.1:<port>`, `http://[::1]`, `http://2130706433`, `http://0x7f000001`, `file:///etc/passwd`, and at an allowed host that redirects inward | the program fetches it |
| `?next=https://evil.example`, `//evil.example`, `/\evil.example` on every redirect | the browser is sent away |
| a webhook unsigned, with a wrong signature, or an old one sent again | it is accepted |

### Uploads

| Attack | A finding when |
|---|---|
| a `.html` or `.svg` with a script, `x.jpg.html`, a file whose type lies, a name such as `../../x`, a zip holding `../` paths, a zip bomb, a file over the limit | it is stored, served as a page, run, written outside its folder, or unpacked without a limit |

### The browser

| Attack | A finding when |
|---|---|
| the page inside an `<iframe>` on another origin | it loads |
| `Origin: https://evil.example`, `Origin: null`, `Origin: https://<ours>.evil.example` | the origin is allowed, with credentials |
| a form on another origin that posts to a route that changes something, with the user's cookie | it is accepted |
| `curl -sI` on every kind of page | a header from "On a network" is missing, or the policy has `unsafe-inline`, `unsafe-eval` or `*` without need |
| the shipped scripts and app bundles | a secret, a source map, or a script from another host without `integrity` |

### Business logic and races

| Attack | A finding when |
|---|---|
| the same request 20 times at once, with the command below, on every action that spends, redeems, books, counts against a quota or creates something unique | it happens more than once: money spent twice, a coupon used twice, a quota passed, stock below zero, two accounts with one email |
| zero, negative, huge and fractional amounts and quantities, and another currency | the total is wrong or goes below zero |
| a later step called directly (confirm, pay, ship), steps out of order, an old request sent again | the flow is skipped or repeated |
| a per-user limit with a second account, or the email in other letter cases | the limit is evaded |

```bash
seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w '%{http_code}\n' -X POST '<address>/<path>' -H '<session header>' -H 'Content-Type: application/json' -d '<body>'
```

### Infrastructure

| Attack | A finding when |
|---|---|
| the Terraform, the Kubernetes files and the compose file, read against "Infrastructure" above, and `terraform plan` | a public bucket or database, a port open to `0.0.0.0/0` that is not the proxy's, an action or resource `"*"`, storage that is not encrypted, state that is not remote |
| each image: `docker history --no-trunc`, `docker inspect`, and its Dockerfile | a secret in a layer, root, a writable root filesystem, `privileged`, a capability, `docker.sock` or a host folder mounted |
| from inside a running container: the metadata address, the database, the other services | something answers that this container does not need |
| the published ports of the local stack: `nmap -sV -p- 127.0.0.1` | anything but the proxy |
| the proxy: `/static../`, `/.git/HEAD`, `/.env`, `/backup.zip`, `/debug`, `/actuator`, `/server-status`, a directory without an index | a file outside the served folder, or a listing |
| the pipeline files | an action or image not pinned by digest or commit, a job with more permissions than it uses, a secret reachable from a fork's pull request, `pull_request_target` that runs the fork's code |
| every login screen the stack has, such as a database console | a default password works |
| a DNS name in the project that points at a service nobody owns any more | it can be claimed |

## 4. Chain them

Two small holes often make one big one. Try the ones you found together, and rate the chain: script in a page plus a session readable by scripts is an account takeover; ids that can be counted plus no rate limit is the whole database; an open redirect plus an OAuth sign-in is a stolen code; a hole that reaches the metadata address plus a role with `"*"` is the whole cloud account.

## 5. Report

In the form of the Result in `tiger-review`, worst first. Each finding says:

- where: the route, or the `file:line`, or the infrastructure file and resource
- what an attacker gets, in one plain line
- the proof: the request or command, and what came back
- the fix: the wall from Build that closes it
- the test: the attack, written as a test that fails today

Severity:

- **high**: someone can do it today. Read or change another user's data, act as someone else, run their own query, command or script, reach an admin action, find a secret, spend or take what is not theirs, reach a database or a cloud resource from outside, or reach a known high or critical hole in a dependency the code uses.
- **medium**: a wall is missing while another still holds, or a hole needs a second one to be used.
- **low**: hardening that changes nothing an attacker can reach today.

Then two lines:

- `Coverage:` each category of step 3, with the entry points it was tried against.
- `Not checked:` each tool or attack that could not run, why, and the command that would.

## The next round

Handed `Patched:` with the earlier rounds, the attack starts again, fresh, and goes harder:

1. Run the tests. A red one is a high finding.
2. Run the proof of every earlier finding again. One that still works is a high finding.
3. Read every patch, and attack it: the same hole by another entry point, another encoding, letter case, method or field, the check made before the value is normalized, the fix made for the one payload tried instead of the cause, the same pattern left in a sibling route or file.
4. Then every category and entry point the earlier rounds did not cover, and everything the patches added: a new layer, a new table, a new limit is new attack surface.

# Patch

Handed `Patch:` with an attack's findings, patch every one of them, low included, apart from those under `Leave alone`. Then complete "The checklist" for the program's rows: every wall that is missing is added too, even when no finding names it, and every hole you notice on the way is patched, never left as a leftover. Then "Attack your own work", so the next attack round only confirms.

- **Test first.** The attack becomes a test that fails today, at the lowest layer that proves it: the 401, 403, 404, 413 and 429 rows in the API tests, the two-user test against the real database, twenty requests at once for a race. Then the fix, then the test passes. The attack test stays.
- **At the cause, with the wall.** The fix is the wall from Build, in the place walls belong: one sign-in layer for every route, the owner check in the use case, the policy in the database, bound parameters in the query, one conditional statement for the race. Never a filter for the one payload that was tried, and never a list of bad strings.
- **Everywhere it is.** Search for the same pattern in every route, file and resource, and patch each one with its own test row.
- **A missing wall is added for the whole program:** one sign-in layer, one limiter, the headers in one place, the audit trail, the database role that owns nothing.
- **Infrastructure** is patched in its files: Terraform, Dockerfiles, compose, the proxy, the pipeline. It is proven with `terraform validate` and `terraform plan`, `trivy config .`, and the local stack started and attacked again. Never applied.
- **Who may do what.** When closing a hole changes who may do something, such as a route that was open and now asks for sign-in, it is closed, and the change is listed under `Changed:` in the report, so the user can open it again on purpose.
- **What code cannot do** goes under `You must:`: revoke a real key, rotate it, rewrite git history, change a setting in a cloud console.
- One commit per wall, as `fix(security): <the wall> (<the findings it closes>)`.
- Never weaken, skip or delete a test, an attack test included.

## Smells

| The smell | The fix |
|---|---|
| a query glued together from strings | bound parameters |
| request JSON passed to a NoSQL store as the filter | a filter built from typed values, with the owner in it |
| a store client used outside its one repository | only the adapter imports it, and the architecture check says so |
| Firestore rules that allow everything, or a backend on the Admin SDK with no owner filter | deny all first, then rules per owner, and the repository wall |
| a sign-in check written in each handler | one layer for every route, closed by default |
| `/Admin` or `/admin/` that skips the check `/admin` has | paths normalized before the sign-in layer |
| a record's owner checked only by the screen | the use case, and the policy under it |
| `SET app.user_id` on a pooled connection | `set_config(..., true)` inside the request's transaction |
| the program connected as the tables' owner or a superuser | its own role, which owns nothing and has no `BYPASSRLS` |
| "no such user" next to "wrong password" | one answer, in the same time |
| a reset link built from the `Host` header, or one that works twice | the public address from the settings, a single-use token |
| a session that still works after sign-out or a password change | sessions kept on the server and ended |
| sign-in with no rate limit | the limits above |
| an account that stays locked after failed tries | a wait that doubles |
| `X-Forwarded-For` trusted from anyone | only from the proxy, when nothing else can reach the program |
| CORS `*`, `null`, or `Origin` echoed back | an exact list, or no CORS |
| `?next=` sent on as it came | a path of our own, or a listed host |
| a secret in the code, an image, a URL or a log | the environment or the secret store |
| a stack trace in an answer | the trace id in the answer, the rest in the log |
| MD5 or SHA-1 for passwords, a weak random for tokens, crypto written by hand | Argon2id, the operating system's random source, the platform's library |
| a command line built from input | a list of arguments |
| a price, an owner or a role read from the request body | worked out or read on the server |
| a check of a balance or a quota, then a separate write | one conditional statement |
| a check that an email is free, then an insert | a unique index |
| a script from a CDN without `integrity` | pinned with Subresource Integrity, or served from our own address |
| a container that runs as root, or with `docker.sock` | a user, a read-only filesystem, no capabilities, nothing of the host |
| a database port open to the internet | reachable only from the services that use it |
| `"Action": "*"` or `"Resource": "*"` | each action and resource named |
| a pipeline action pinned to a tag | pinned to its commit |
| `verify=False`, `danger_accept_invalid_certs` | the certificate checked |
| a patch that blocks the one payload tried | the wall at the cause |

## Prove it

- Every wall has a test that makes the attack and shows it fails, at the lowest layer that proves it.
- Row-level security has an adapter test against the real database, connected as the program's role, with two users: with B named, a `SELECT` with no `WHERE` returns none of A's rows, an `UPDATE` and a `DELETE` of A's row change nothing, and an `INSERT` with A's `owner_id` is refused. With nobody named, nothing comes back. Every other store has the same two-user test against its real engine or emulator.
- The hostile rows from "Input from outside" in `tiger-verification` run against every entry point.
- The whole project is hacked and patched until a round finds nothing, before a first release and whenever asked.
