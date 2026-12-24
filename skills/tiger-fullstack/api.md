# The API

For a route, a request or response type, an error body, sign-in, and the calls the app makes to them.

## The contract

- The types in `crates/api` are the contract. The backend and `app_core` both use them, so a renamed field breaks the build on both sides at once.
- The backend writes the same contract as `openapi.yaml` from those types, for anyone else who calls the API, and serves it at `GET /api/v1/openapi.json`. Every endpoint is in it, and nothing in it is gone (OWASP API9).
- A rule both sides need, such as what a valid id or title is, lives once in `domain`, as `NoteId::parse` and `NoteTitle::parse`. The backend's handlers and `app/rust` call it. Neither side keeps its own copy, not even one line of `Uuid::parse_str`.
- A task in `app_core` that calls an endpoint waits for the task that puts its types in `crates/api`. Everything else on the two sides shares no file and is built at the same time.

## Paths

```
GET    /api/v1/orders                       the list
POST   /api/v1/orders                       create one
GET    /api/v1/orders/{orderId}             one
PATCH  /api/v1/orders/{orderId}             change some of its fields
DELETE /api/v1/orders/{orderId}             delete it
GET    /api/v1/orders/{orderId}/lines       a list that belongs to one order
POST   /api/v1/orders/{orderId}/cancel      an action that is not create, change or delete
```

- Every endpoint starts with `/api/v1`. The health endpoints are the only ones outside it.
- A collection is a plural noun in lower case, words joined by `-`: `/api/v1/delivery-slots`, never `/api/v1/getDeliverySlot`.
- A verb appears only for an action, with POST, as the last part of the path.
- At most one level of nesting. Anything deeper is its own collection with a filter.
- No trailing slash and no file extension.

## Versions

- The major version is in the path: `v1` (Google AIP-185). Never a minor version such as `v1.2`, a date, or a version in a header.
- Only a breaking change makes `v2`. Adding an endpoint, an optional input or a field in a response is not breaking, and stays in `v1`. Clients ignore fields they do not know.
- Breaking: removing or renaming a field or an endpoint, changing a field's type or meaning, making an input required, changing a status code.
- An installed app cannot be made to update. `v1` keeps answering as long as the oldest app version still supported is out there. It sends the headers `Deprecation` (RFC 9745) and `Sunset` (RFC 8594) once its end date is set.
- A breaking change is always asked (`tiger-grill`: a public API other people depend on).

## Status codes

| Request | Success |
|---|---|
| GET a list or one | 200 |
| POST that creates | 201, the new record, and `Location: /api/v1/orders/ord_8f2k` |
| POST an action | 200 with the result, or 202 when it finishes later |
| PATCH | 200 and the whole record after the change |
| DELETE | 204 and no body |

| What went wrong | Status |
|---|---|
| the body is not JSON, a query parameter cannot be read, or the path is not valid text, such as `%FF` | 400 |
| not signed in, or the session expired | 401 |
| signed in, but this caller may not do this | 403 |
| no such record, an id in the path that is not in our format, or a record that belongs to someone else | 404, apart from a DELETE, as under "Safe to send twice" |
| it conflicts with what is stored: a duplicate, or the wrong state such as "already shipped" | 409 |
| the body is too large | 413 |
| the body is not `application/json` | 415 |
| it parsed, but a field is missing, unknown, of the wrong type, or breaks a rule | 422 |
| too many requests | 429, with `Retry-After` |
| our fault | 500 |
| a service it needs is down | 503 |

Never 200 with an error inside the body. axum's own `Json` extractor already answers 400, 415 and 422 in these cases. Its rejections are turned into the error body below too.

## The error body

Every 4xx and 5xx answer has the same shape, the problem details of RFC 9457, sent as `Content-Type: application/problem+json`:

```json
{
  "type": "https://example.com/problems/out-of-stock",
  "title": "Out of stock",
  "status": 409,
  "detail": "Only 2 of product p_42 are left, 3 were asked for.",
  "instance": "/api/v1/orders",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"
}
```

- `type` names the kind of problem, and the app switches on it. Use `about:blank` when the status says it all.
- `title` is the same for every problem of that type. `detail` describes this one.
- A 422 lists every field that is wrong: `"errors": [{"detail": "must be an email address", "pointer": "#/email"}]`.
- `traceId` is the `trace_id` on every log line and audit record of this request (`tiger-logging`), so a user's screenshot leads to all of them.
- A 500 says only "Internal error" and its `traceId`. The stack trace, the SQL and the error text go to the log, never to the response.
- One place builds it: one error type in the backend, with one `IntoResponse` that maps each domain error to its status and its type. A handler never writes its own error JSON.

## JSON

- Every body is a JSON object, never a bare list or value, so a field can be added later.
- Field names are camelCase, set once per type with `#[serde(rename_all = "camelCase")]`.
- Times are RFC 3339 in UTC: `"2026-11-11T09:30:00Z"`. A date alone is `"2026-11-11"`. Never a number of seconds, and never a local time without its offset.
- Money is a decimal string and a currency code: `{"amount": "19.99", "currency": "THB"}`. Never a float.
- Ids are strings, such as `"ord_8f2k"` or a UUID.
- A fixed set of values is a string: `"status": "SHIPPED"`, never `2`.
- The types in `crates/api` are not the domain types or the database rows. Only the fields they name go out, and only the fields they name are read. Request types carry `#[serde(deny_unknown_fields)]`, so an extra field such as `"role": "admin"` in a sign-up is refused with 422 (OWASP API3).
- serde's derive also reads a struct from a JSON list, by position, so `["Buy milk"]` would pass as `{"title": "Buy milk"}`. The backend has one JSON extractor of its own that refuses any body that is not an object with 422, then deserializes the type. It is used for every request type. Never a hand-written `Visitor` for each type.

## Lists

- A list that can grow past a few hundred rows for one caller, such as orders, messages or anything a program adds to, returns pages from its first version: `GET /api/v1/orders?limit=20&cursor=eyJpZCI6...`. A list a person fills by hand and that stays short, such as their todo lists, comes back whole as `{"items": [...]}`: no `limit`, no cursor, and no "load more" in the app. Pages can be added to it later without breaking anybody.
- The answer of a list with pages is `{"items": [...], "nextCursor": "eyJpZCI6..."}`. `nextCursor` is `null` on the last page.
- The cursor is opaque. The client sends back what it was given and never builds one (Google AIP-158).
- `limit` has a default and a largest value, named in the spec, such as 20 and 100. A larger `limit` is cut to the largest.
- The order always ends on a unique field, as in `createdAt` then `id`, so no item is shown twice or skipped.
- A filter is a query parameter named after its field: `?status=SHIPPED`. Sorting is `?sort=-createdAt`.

## Safe to send twice

- GET, PUT and DELETE give the same result when they are sent twice. A DELETE of a record that is already gone answers 204 again, so a phone that sends it again after a lost answer sees no error. So does a DELETE of someone else's record, which is left as it is and written to the audit trail as `refused`: to the caller, both look like a record that is not there.
- A POST that must not happen twice, such as placing an order or taking a payment, takes an `Idempotency-Key` header. The same key again returns the first answer and does nothing new (IETF draft `httpapi-idempotency-key-header`). A phone on a bad network sends things twice.

## Health

- `GET /livez` answers 200 while the process runs. It checks nothing outside the process, so a database outage does not restart every container.
- `GET /readyz` answers 200 when the service can serve, such as when its database answers, and 503 when it cannot.
- Both are outside `/api/v1`, need no sign-in, and put no detail in the body.

## Sign-in

- In the browser, the backend runs the sign-in. It runs the OAuth 2.0 code flow with PKCE (the `oauth2` crate) and sets the session in a cookie: `HttpOnly; Secure; SameSite=Lax; Path=/`. The app in the browser never holds a token.
- On a phone or desktop, the app's Rust runs the same flow (RFC 8252, OAuth 2.0 for Native Apps). Rust builds the address with PKCE. Dart opens it in the system browser with `flutter_web_auth_2` and hands back the address the sign-in returned to. Rust then trades the code for the tokens. Never a WebView inside the app.
- The refresh token is kept in Keychain or Keystore through `flutter_secure_storage`. Never in SharedPreferences or a file. Calls carry `Authorization: Bearer <token>`.
- The backend checks the cookie and the token in one place, for every request.
- A request that changes something is never a GET. A cookie request whose `Origin` header is not the app's own address, which is a setting, is refused with 403.

## OWASP API Security Top 10 (2023)

| Risk | The rule |
|---|---|
| API1 object level authorization | every id in a request is checked against the caller in the use case, and a record that is not theirs is 404. Postgres row-level security holds it a second time, as `tiger-security` says |
| API2 authentication | as under Sign-in. Sign-in, sign-up and password reset have the tight limits of `tiger-security`, and answer 429 over them |
| API3 object property level authorization | the types in `crates/api`, as under JSON |
| API4 unrestricted resource consumption | a rate limit on every route, with the defaults of `tiger-security`: `tower_governor`, keyed by the user id when signed in and otherwise by the address nginx passes in `X-Real-IP`. A largest page, a largest body, a timeout on every outgoing call. In `app_core` it is set on each request with `.timeout(Duration::from_secs(10))`, because reqwest has no client-wide timeout in the browser |
| API5 function level authorization | the backend checks the role for every endpoint. A hidden button is not a check |
| API6 sensitive business flows | a flow that can be abused at volume, such as sign-up or checkout, gets a limit per caller. The number is asked |
| API7 server-side request forgery | the backend never fetches a URL a user gave, unless its host is on a list in the settings |
| API8 security misconfiguration | no stack trace in a response, no CORS (one origin, as under Docker images), the headers below, debug off |
| API9 improper inventory management | every endpoint is in the contract, and an old version is listed with its sunset date |
| API10 unsafe consumption of APIs | what another API returns is checked like user input |

## Prove it

| Run | Must show |
|---|---|
| `cargo fmt --check && cargo clippy --all-targets -- -D warnings` | nothing to fix |
| `rustup target add wasm32-unknown-unknown && cargo check -p app_core --target wasm32-unknown-unknown` | it builds: the app's logic also runs in the browser |
| `cargo run -p backend -- openapi > openapi.yaml && git diff --exit-code openapi.yaml` | no difference: the contract is current |
| `curl -fsS http://localhost:8080/api/v1/<collection>` | 200 and `{"items": [...]}`, with `nextCursor` when the list has pages, through `web` |
| `curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://localhost:8080/api/v1/<collection>/missing` | `404 application/problem+json` |

The rows that use port 8080 follow "The port" in `containers.md`.

- The rules are tested in Rust. Domain tests run in `crates/domain`, and use case tests run in `app_core` against an in-memory version of the API client.
- The list "Input from outside" in `tiger-verification` runs against every endpoint that takes input.

## Smells

| The smell | The fix |
|---|---|
| `/api/getOrders`, `/api/order/list` | `GET /api/v1/orders` |
| `/api/v1.2/orders`, `?version=2` | the major version in the path, and only that |
| 200 with `{"success": false}` | the right status and a problem body |
| each handler with its own error JSON | one error type with one `IntoResponse` |
| a stack trace or SQL in a response | "Internal error" and the `traceId`. The detail goes to the log |
| a list that can grow long with no `limit` | cursor pages, from the first version |
| the database row returned as the response | a type in `crates/api` |
| a hand-written serde `Visitor` for a request type | the one extractor that refuses a body that is not an object |
| a table of users' rows with no policy | row-level security in the migration that creates it |
