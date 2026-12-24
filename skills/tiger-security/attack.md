# Attack

Everything here runs against the throwaway copy, never against what is live. For your own work, do the categories of what you built. When you hack the whole project, run every attack from your list of step 1 in `hack.md` first, then every category below against every entry point it applies to, so nothing is left out. The payloads are where to start: change them to fit what the code does, and when one is refused, try its variants: another encoding, another letter case, another method, another entry point that reaches the same code, another field, the same request twenty times at once.

## Sign-in and sessions

| Attack | A finding when |
|---|---|
| sign in with an unknown name, then with a known name and a wrong password; ask for a reset and, in a program that sends email, a sign-up with a known email | the status, the body or the time differ (time: the median of 20 tries differs by more than 50 ms) |
| 30 wrong passwords on one account, then 30 more with a new `X-Forwarded-For` each time | no 429, or the new header resets the count |
| sign in, then compare the session before and after | the same session id |
| sign out, change the password, wait past the idle limit, then use the old session | it still works |
| use a reset link twice, after its time, the first of two, and ask for one with `Host: evil.example` | an old, used or late link works, or the link points at `evil.example` |
| a token with `"alg":"none"`, a changed payload such as `"role":"admin"`, the signature removed, an expired one, one signed with the public key as an HMAC secret, one made from a key found in the code | any of them is accepted |
| an OAuth sign-in with a changed `redirect_uri`, without `state`, or a code used twice | the sign-in completes |
| skip the second factor by calling the next endpoint, or try 1,000 codes | it lets you in, or nothing stops the tries |
| the session in the URL, in `localStorage`, or in a cookie without `HttpOnly`, `Secure` or `SameSite` | it is there |

## Access to what is not yours

| Attack | A finding when |
|---|---|
| as B, every method on every route that takes an id of A's: in the path, the query, the body, and nested ids such as `/orders/1/items/2` | A's data is shown or changed, or the answer differs from the one for an id that does not exist |
| as a plain user, every admin route and action | anything but 403 |
| `"role":"admin"`, `"owner_id":<A's id>`, `"price":0`, `"verified":true` added to a body | the field is stored |
| other methods on each route, `X-HTTP-Method-Override: DELETE`, and `/ADMIN`, `/admin/`, `/admin;x`, `/%61dmin`, `/api/v1/x/../admin`, `//admin` | it is reached without the check of the plain route |
| ids counted up and down from your own | other records are found |
| the store reached the way the app's clients can reach it: Firestore with B's sign-in, a bucket or file URL without signing, the cache or the database port | A's data comes back |

## Injection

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

## Limits

| Attack | A finding when |
|---|---|
| a 20 MB body on every route that takes one | anything but 413, or the program holds it all in memory |
| a client that sends a few bytes and stops | the connection is still open after 30 seconds |
| 200 requests in a minute on one route, signed in and not | no 429 |
| `limit=100000` on every list that has pages | more than the largest page comes back |

## Outside calls

| Attack | A finding when |
|---|---|
| a URL the program fetches, pointed at `http://169.254.169.254/latest/meta-data/`, `http://127.0.0.1:<port>`, `http://[::1]`, `http://2130706433`, `http://0x7f000001`, `file:///etc/passwd`, and at an allowed host that redirects inward | the program fetches it |
| `?next=https://evil.example`, `//evil.example`, `/\evil.example` on every redirect | the browser is sent away |
| a webhook unsigned, with a wrong signature, or an old one sent again | it is accepted |

## Uploads

| Attack | A finding when |
|---|---|
| a `.html` or `.svg` with a script, `x.jpg.html`, a file whose type lies, a name such as `../../x`, a zip holding `../` paths, a zip bomb, a file over the limit | it is stored, served as a page, run, written outside its folder, or unpacked without a limit |

## The browser

| Attack | A finding when |
|---|---|
| the page inside an `<iframe>` on another origin | it loads |
| `Origin: https://evil.example`, `Origin: null`, `Origin: https://<ours>.evil.example` | the origin is allowed, with credentials |
| a form on another origin that posts to a route that changes something, with the user's cookie | it is accepted |
| `curl -sI` on every kind of page | a header from "On a network" is missing, or the policy has `unsafe-inline`, `unsafe-eval` or `*` without need |
| the shipped scripts and app bundles | a secret, a source map, or a script from another host without `integrity` |

## Business logic and races

| Attack | A finding when |
|---|---|
| the same request 20 times at once, with the command below, on every action that spends, redeems, books, counts against a quota or creates something unique | it happens more than once: money spent twice, a coupon used twice, a quota passed, stock below zero, two accounts with one email |
| zero, negative, huge and fractional amounts and quantities, and another currency | the total is wrong or goes below zero |
| a later step called directly (confirm, pay, ship), steps out of order, an old request sent again | the flow is skipped or repeated |
| a per-user limit with a second account, or the email in other letter cases | the limit is evaded |

```bash
seq 20 | xargs -P 20 -I{} curl -s -o /dev/null -w '%{http_code}\n' -X POST '<address>/<path>' -H '<session header>' -H 'Content-Type: application/json' -d '<body>'
```

## Infrastructure

| Attack | A finding when |
|---|---|
| the Terraform, the Kubernetes files and the compose file, read against `infrastructure.md`, and `terraform plan` | a public bucket or database, a port open to `0.0.0.0/0` that is not the proxy's, an action or resource `"*"`, storage that is not encrypted, state that is not remote |
| each image: `docker history --no-trunc`, `docker inspect`, and its Dockerfile | a secret in a layer, root, a writable root filesystem, `privileged`, a capability, `docker.sock` or a host folder mounted |
| from inside a running container: the metadata address, the database, the other services | something answers that this container does not need |
| the published ports of the local stack: `nmap -sV -p- 127.0.0.1` | anything but the proxy |
| the proxy: `/static../`, `/.git/HEAD`, `/.env`, `/backup.zip`, `/debug`, `/actuator`, `/server-status`, a directory without an index | a file outside the served folder, or a listing |
| the pipeline files | an action or image not pinned by digest or commit, a job with more permissions than it uses, a secret reachable from a fork's pull request, `pull_request_target` that runs the fork's code |
| every login screen the stack has, such as a database console | a default password works |
| a DNS name in the project that points at a service nobody owns any more | it can be claimed |

