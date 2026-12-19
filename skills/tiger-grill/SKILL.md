---
name: tiger-grill
description: Interview the user until a request is clear enough to build and test. A playbook of rounds for building anything - why and for whom, what the first version does, rules and cases, data, the outside world, qualities and limits, running it, and done - plus what else to ask for each kind of system - an app, public pages, an API, a command line tool, a job or pipeline, a feature that calls a language model, a model that is trained, infrastructure, a change to an existing system. One question at a time, each with a recommended answer that builds the simplest thing that works. The questions are the open leaves of the decision tree and the open items of the playbook, found after reading the code, never guessed. Ends with exact rules, exact error cases and acceptance criteria the user confirmed. Use when a request is vague, large or risky, when the user says "grill me" or asks to clarify or think something through, and before building anything where a wrong guess is expensive.
---

# Grill

A vague request builds the wrong thing. Ask until every answer is exact enough to test, then stop.

Two jobs are in here. Finding the questions is done by whoever plans: in `/vibe` that is the planner, and it hands over numbered questions with the answer it recommends. Asking them is done by the session that talks to the user: a spawned agent cannot.

## How to ask

- Handed questions by a planner: ask exactly those. Do not read the code to look for more. A new question that comes up goes back to the planner.
- One question at a time. Never a list.
- Give two to four answers to pick from, the recommended one first, with why.
- Use your agent's question tool when it has one. Otherwise ask in the chat, end your turn, and wait.
- Take the answer in the user's own words. Do not improve it.
- Push back: on a contradiction, show the two things that disagree; on scope growing, offer to split it into another version.
- Picking the recommended answer to the question you just asked, such as "the recommended one", "yes" or its number, is the user's own answer. Record it as theirs, also for something under "Always ask".
- A quick "just build it", or "take the recommended answers for the rest", is not an answer to the questions not asked yet. Take the recommended answer for each of those, list them, and record each as decided for them. Never for something under "Always ask": still ask each of those, one at a time, and the user may answer it with one word.
- Ideas are not questions. After the last question, show the planner's ideas, each with what it helps and what it adds, and ask once which to add. The user may pick several or none. Nothing is picked for them.

## What to ask

- Read first. Whatever the living docs, the code map, the code or the tests can answer is not a question. Nor is what a skill's rule already decides, such as moving the code into its layers.
- Draw the tree with `tiger-decision-tree` for each rule in the request, before the first question. Every leaf whose result nobody has stated is a question. This finds the cases the user did not think of, which are the ones that go wrong.
- Ask only what changes what gets built. If every answer leads to the same code, do not ask.
- Each question carries a recommended answer: for a rule, the one that builds less; for a quality or a part of the system, the "Start here" line in `tiger-system-design`. A user who agrees to everything gets the simplest thing that does the job.

## The playbook

Before anything is built, go through these rounds in order. A small change touches a round or two. A new system, a new app or a new service goes through every round. Inside a round, ask first what changes the build most. A later answer may reopen an earlier item.

An item is closed when its answer is a number, a name or an exact sentence, not an adjective. An item that does not apply is `n/a` with the reason.

### 1. Why, and for whom

| Item | Closed when you can say |
|---|---|
| who | each kind of person who uses it, and what they do today without it |
| problem | what goes wrong for them today, or what they cannot do |
| why | the real reason, found by asking why until it stops: a deadline, a customer, a cost, a rule |
| success | how we will know it worked, as a number or an event: "staff stop taking bookings by phone" |

### 2. What the first version does

| Item | Closed when you can say |
|---|---|
| first version | the fewest things a user can do that meet the goal. Everything else is named and left for later, as ideas |
| happy path | for each of those things, each step: what the user does, what the system answers |
| what is seen | for anything with a screen: what is on it, what moves, and what it should look like, as a reference the user named or picked |

### 3. Rules and cases

| Item | Closed when you can say |
|---|---|
| rules | each rule with its real values: the formula, the limit, the rounding, what wins on a conflict |
| cases | the result of every leaf of the decision tree |
| who is allowed | who can do each thing, who cannot, and who sees whose data |

### 4. Data

| Item | Closed when you can say |
|---|---|
| what is stored | each thing kept, the fields that matter, who owns it, how long it is kept, and what deleting it means |
| size | how many users, records and requests today, and in a year |
| freshness | which data may be seconds or minutes old, and which must always be exact, such as a balance or a free slot |
| sensitive data | which data is personal, money or health, and which rules or laws apply |
| data that exists | data to bring in from an old system or a file, and what to do with what does not fit |

### 5. The outside world

| Item | Closed when you can say |
|---|---|
| outside systems | each system it depends on, what it needs from it, and what the user sees when it is down |
| slow or later work | what may finish after the user moves on, such as an email or a report, and what the user sees meanwhile |

### 6. Qualities and limits

Each is asked with the "Start here" answer from `tiger-system-design` recommended, and with the price of more.

| Item | Closed when you can say |
|---|---|
| what wins | the one or two qualities that win, and what is given up on purpose: "optimizing for time to ship, not for scale" |
| uptime | how bad five minutes down is, and the target, such as 99.9% (about 9 hours down a year) |
| data loss and recovery | how much data may be lost, and how long it may be down after a disaster |
| speed | how fast most answers must come back, in milliseconds |
| the box | the deadline, who builds it, the budget a month, technology that must or must not be used |

### 7. Running it

| Item | Closed when you can say |
|---|---|
| where | where it runs, and at which address people reach it |
| who runs it | who is told when it breaks, and what they look at |
| releases | how a new version goes out, and how a bad one is undone |

### 8. Done

| Item | Closed when you can say |
|---|---|
| acceptance | how we will see that it works, as given, when, then, with real data |
| limits | what must not change, and what is out of scope for this version |
| look again when | the number or event that would change the design, such as "a second clinic joins" |

### By kind of system

Add these to the rounds above for the kind being built. A system can be several kinds.

| Kind | Also ask |
|---|---|
| an app with screens | which platforms: web, phone, desktop; how people sign in; whether it must work offline; which languages; a look to follow; who must be able to use it with a screen reader or a keyboard |
| public pages for search engines | which pages, in which languages, and what each must be found for |
| an API other programs call | who calls it, how they prove who they are, how many calls they may make, and what counts as breaking them |
| a command line tool or script | the input and the output, exactly; where it runs; run once or again and again |
| a background job or a data pipeline | when it runs, how much one run handles, what happens when a run stops halfway, and whether running it twice is safe |
| a feature that calls a language model | which model and provider; the cost of one call and the budget a month; how wrong an answer may be, and who sees it; a few real examples with the right answer, to judge it by; what data may be sent to the provider |
| a model that is trained | what data, how much and who may use it; the number that says it is good enough, and on which held-out data; how long one full run takes, on which machine, and what it may cost; what the program does when the model is wrong |
| infrastructure | which cloud and region, which environments, and who applies a change; what already runs there, such as a cluster, Argo CD or Vault |
| a change to an existing system | who and what depends on today's behavior, what must not change, and what happens to the data already stored |

## Always ask

Never choose a default for these. They are questions, even when the user is in a hurry:

- money: prices, rounding, refunds
- who is allowed: login, roles, reaching other people's data
- personal data
- deleting or overwriting data
- a public API or a file format other people depend on
- a change that cannot be undone
- the price of a quality: an uptime target above 99.9%, near-zero data loss, a second region, a second database, or splitting into services
- a new product or screen with nothing to go on: who it is for, what they do there, and how it should look and feel

## Finish

1. The answers go into the spec: Behavior, Design, Cases, Acceptance, Decisions. Each leaf of the Cases tree says where its result came from.
2. Show the finished tree and the acceptance criteria in plain words, in ten lines at most.
3. Ask one last question: "Build this?" Build only after a yes. A change of mind reopens the item it touches.

If the user only wants to think it through, do the interview and write nothing.
