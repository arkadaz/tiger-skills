# Infrastructure and watching

For images, compose, the proxy, the network, the cloud, the pipeline, and what runs in production with users.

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

## Smells

| The smell | The fix |
|---|---|
| a container that runs as root, or with `docker.sock` | a user, a read-only filesystem, no capabilities, nothing of the host |
| a database port open to the internet | reachable only from the services that use it |
| `"Action": "*"` or `"Resource": "*"` | each action and resource named |
| a pipeline action pinned to a tag | pinned to its commit |
