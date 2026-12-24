# The playbook

Before anything is built, go through these rounds in order. A small change touches a round or two. A new system, a new app or a new service goes through every round. Inside a round, ask first what changes the build most. A later answer may reopen an earlier item.

An item is closed when its answer is a number, a name or an exact sentence, not an adjective. An item that does not apply is `n/a` with the reason.

## 1. Why, and for whom

| Item | Closed when you can say |
|---|---|
| who | each kind of person who uses it, and what they do today without it |
| problem | what goes wrong for them today, or what they cannot do |
| why | the real reason, found by asking why until it stops: a deadline, a customer, a cost, a rule |
| success | how we will know it worked, as a number or an event: "staff stop taking bookings by phone" |

## 2. What the first version does

| Item | Closed when you can say |
|---|---|
| first version | the fewest things a user can do that meet the goal. Everything else is named and left for later, as ideas |
| happy path | for each of those things, each step: what the user does, what the system answers |
| what is seen | for anything with a screen: what is on it, what moves, and what it should look like, as a reference the user named or picked |

## 3. Rules and cases

| Item | Closed when you can say |
|---|---|
| rules | each rule with its real values: the formula, the limit, the rounding, what wins on a conflict |
| cases | the result of every leaf of the decision tree |
| who is allowed | who can do each thing, who cannot, and who sees whose data |

## 4. Data

| Item | Closed when you can say |
|---|---|
| what is stored | each thing kept, the fields that matter, who owns it, how long it is kept, and what deleting it means |
| size | how many users, records and requests today, and in a year |
| freshness | which data may be seconds or minutes old, and which must always be exact, such as a balance or a free slot |
| sensitive data | which data is personal, money or health, and which rules or laws apply |
| data that exists | data to bring in from an old system or a file, and what to do with what does not fit |

## 5. The outside world

| Item | Closed when you can say |
|---|---|
| outside systems | each system it depends on, what it needs from it, and what the user sees when it is down |
| slow or later work | what may finish after the user moves on, such as an email or a report, and what the user sees meanwhile |

## 6. Qualities and limits

Each is asked with the "Start here" answer from `tiger-system-design` recommended, and with the price of more.

| Item | Closed when you can say |
|---|---|
| what wins | the one or two qualities that win, and what is given up on purpose: "optimizing for time to ship, not for scale" |
| uptime | how bad five minutes down is, and the target, such as 99.9% (about 9 hours down a year) |
| data loss and recovery | how much data may be lost, and how long it may be down after a disaster |
| speed | how fast most answers must come back, in milliseconds |
| the box | the deadline, who builds it, the budget a month, technology that must or must not be used |

## 7. Running it

| Item | Closed when you can say |
|---|---|
| where | where it runs, and at which address people reach it |
| who runs it | who is told when it breaks, and what they look at |
| releases | how a new version goes out, and how a bad one is undone |

## 8. Done

| Item | Closed when you can say |
|---|---|
| acceptance | how we will see that it works, as given, when, then, with real data |
| limits | what must not change, and what is out of scope for this version |
| look again when | the number or event that would change the design, such as "a second clinic joins" |

## By kind of system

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
