# The system, drawn

One page of pictures shows a person the whole system: `docs/human/system.html`, from the network at the top to the last service at the bottom. A program draws it from the facts in `docs/agent/system.json`, so nothing is placed by hand and agents read the same facts as text.

```bash
node '<the folder of this skill>/system.mjs' docs/agent/system.json docs/human/system.html
```

It also writes the first picture as `docs/human/system.svg`, which the project's `README.md` for people shows. It prints one line for each fact that points at nothing, and draws only when there is none: fix the facts, never the page.

## What is drawn

| Picture | From | Shows |
|---|---|---|
| The whole system | `zones`, `parts`, `links` | every part that runs, where it runs, and how each two talk |
| What a request passes | `checks` | every check in the order a request meets them, and the answer when it fails |
| A journey, one picture each | `journeys` | the main things a person does, step by step through the parts |
| What is stored | `tables` | every table, every column with why it is there, and what points to what |

## The facts

```json
{
  "title": "Notes",
  "zones": [
    { "id": "internet", "name": "Internet", "note": "anyone with a browser" },
    { "id": "private", "name": "Private network", "inside": "Google Cloud, asia-southeast1", "note": "no public address" }
  ],
  "parts": [
    { "id": "browser", "zone": "internet", "kind": "browser", "name": "Browser", "facts": ["Keeps: cookie __Host-session"], "source": "app/lib/main.dart" },
    { "id": "backend", "zone": "private", "kind": "backend", "name": "backend (Rust, axum)", "facts": ["Port: 8000, 2 copies", "CORS: none, same address"], "source": "compose.yaml" }
  ],
  "links": [
    { "from": "browser", "to": "backend", "name": "HTTPS 443, /api/v1", "facts": ["Sends: cookie __Host-session", "TLS: 1.2 and 1.3"], "source": "docker/web.nginx.conf.template" }
  ],
  "checks": [
    { "at": "backend", "name": "Sign-in", "facts": ["Field: cookie __Host-session", "Ends: 30 min idle, 12 h in all"], "refused": "401 sign in first", "source": "crates/backend/src/adapters/inbound/session.rs" }
  ],
  "journeys": [
    { "name": "Someone reads their notes", "steps": [
      { "from": "browser", "to": "backend", "text": "GET /api/v1/notes" },
      { "from": "backend", "to": "browser", "text": "200 with their notes", "answer": true } ] }
  ],
  "tables": [
    { "name": "notes", "columns": [
      { "name": "id", "why": "which note", "key": true },
      { "name": "owner_id", "why": "whose it is", "to": "users" } ], "source": "crates/backend/migrations/0001_init.sql" }
  ]
}
```

- **Zones** go from the outside in, in the order of the list: the internet, the edge, the private network, the data, and last the services of others. A program on one computer has zones too: the person, the program, the disk, the services it calls.
- **Parts** are the things that run or keep something, from the first the network meets to the last: DNS, the CDN, the firewall, the load balancer, the proxy, the app in the browser and on the phone, the backend, each worker and job, the database, the cache, the queue, the bucket, the secrets, the logs, and each outside service. Only parts the project has. A part it lacks is not drawn as if it were there.
- `kind` is one of `person browser phone frontend dns cdn firewall balancer proxy backend worker job program model database cache queue storage file secret signin mail service logs monitor`.
- **Links** go from the part that calls to the part that is called. `name` is the protocol and the port or path.
- **Facts are the details, and there are many.** Each is one short line, `Label: value`, with the real value from the code:
  - of a part: the port, how many copies, the version, what it serves or keeps, its settings by name, its limits, its CORS rule, its headers, its roles, its health check, its backups;
  - of a link: what signs the call in and in which field, header or cookie, what is encrypted, what is added on the way, the timeout and the retries.
- **Checks** are in the order the request meets them, from the network to the row in the database: TLS, size, limits, CORS, the sign-in with its field, the role, the input, the owner, the row policy. `refused` is the exact answer.
- **Journeys** are the two to five things people do most, each up to about 15 steps. `"answer": true` draws the way back dashed.
- **`source`** is the file that shows the fact, or the user's answer, such as `user, v3 question 2`. Never write a fact from memory: open the file. The value of a secret is never a fact, only its name.
- The words follow the rules for `docs/human/`, in the language the user reads.
- An empty list is left out, and so is its picture.

## Look at it

After it is drawn, look at the page as the user will: `system.svg` or a picture of the page made with the browser the machine has. When a picture is crowded, shorten the facts. Then ask of every box: does the code really do this today?
