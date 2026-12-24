# Screens and journeys

## Screens

A screen is verified with Playwright, in a real browser, against the real running app. Click the real button, type in the real field, read what the page shows.

- Find things the way a user does: by role, label or visible text (`getByRole`, `getByLabel`, `getByText`), not by CSS classes or ids made for tests.
- Assert on what the user sees: the text, the row, the message. Not on internal state.
- A component test in a fake DOM, a snapshot, or a search of the HTML does not verify a screen.
- A screen change that Playwright never clicked through is not verified.

A Flutter app draws on a canvas, so its screens need a few steps of their own, in the browser and on a device: they are under "Prove it" in `tiger-fullstack`'s `app.md`. A widget test alone does not verify a screen.

Playwright already has what keeps journeys fast, so use it and build none of it yourself:

| Need | Use |
|---|---|
| run in parallel | `fullyParallel: true` and workers |
| start signed in | a saved `storageState` |
| no sleeps | assertions that wait: `await expect(...).toBeVisible()` |
| run only what a change touches | tags and `--grep @orders` |
| split across machines | `--shard=1/4` |
| start the app for the run | `webServer` in the config |

## Journeys

- One journey is one user goal in a few steps: "sign in and see my orders", not "everything a user can do".
- Each journey creates its own data through the API or the database, never by clicking through other screens first.
- No journey depends on another, on run order, or on data another one left behind. That is what lets them run in parallel.
- Start signed in: reuse a saved session instead of typing a password in every journey.
- Never sleep. Wait for the thing you need: the element, the response, the row.
- One browser and one server per worker, not per journey.
- Swap third parties for an in-memory adapter, unless the journey is about that third party.
- Tag every journey with the feature it covers, and tag the few that prove the app starts and its main path works as `smoke`.
