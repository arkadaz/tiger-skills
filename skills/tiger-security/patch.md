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
