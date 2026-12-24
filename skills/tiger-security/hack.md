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

Open `attack.md`, next to this file, and work through all of it.

## 4. Chain them

Two small holes often make one big one. Try the ones you found together, and rate the chain: script in a page plus a session readable by scripts is an account takeover; ids that can be counted plus no rate limit is the whole database; an open redirect plus an OAuth sign-in is a stolen code; a hole that reaches the metadata address plus a role with `"*"` is the whole cloud account.

## 5. Report

In the form of the Result in `tiger-review`, worst first. Each finding says:

- where: the route, or the `file:line`, or the infrastructure file and resource
- what an attacker gets, in one plain line
- the proof: the request or command, and what came back
- the fix: the wall from Build that closes it
- the test: the attack, written as a test that fails today
- the user must decide: what the code cannot tell, such as who may do this, with what you recommend. Leave it out when there is nothing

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
2. Run the proof of every earlier finding again. One that still works is a high finding, unless it is under `Leave alone`.
3. Read every patch, and attack it: the same hole by another entry point, another encoding, letter case, method or field, the check made before the value is normalized, the fix made for the one payload tried instead of the cause, the same pattern left in a sibling route or file.
4. Then every category and entry point the earlier rounds did not cover, and everything the patches added: a new layer, a new table, a new limit is new attack surface.
