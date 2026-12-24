# On a network

For whatever is reached over a network: a route, a page, a cookie, an upload, a webhook, a call that goes out. The values are the defaults of "The checklist" in `SKILL.md`, and settings the spec may change.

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
  - A request over a limit is logged at warning: its one request line, no second line and no counter for it.
- **Size and time limits.** A largest body (1 MB unless the spec says otherwise), answered with 413. A largest page, for a list that has pages. A client that sends nothing for 10 seconds is cut off, the headers included, and every request is done within 30 seconds. Every call that goes out has a timeout.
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

## Smells

| The smell | The fix |
|---|---|
| a sign-in check written in each handler | one layer for every route, closed by default |
| `/Admin` or `/admin/` that skips the check `/admin` has | paths normalized before the sign-in layer |
| sign-in with no rate limit | the limits above |
| an account that stays locked after failed tries | a wait that doubles |
| `X-Forwarded-For` trusted from anyone | only from the proxy, when nothing else can reach the program |
| CORS `*`, `null`, or `Origin` echoed back | an exact list, or no CORS |
| `?next=` sent on as it came | a path of our own, or a listed host |
| a stack trace in an answer | the trace id in the answer, the rest in the log |
| a script from a CDN without `integrity` | pinned with Subresource Integrity, or served from our own address |
