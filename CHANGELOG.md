# Changelog

## 0.3.1

- `start-tracking` gets to the first entry with one quick yes when the user already gave what to track and a first item ("Track my subscriptions: $20/mo AI plan, renews on the 20th."): it proposes one small table in one line, and once they agree creates it, records the item and replies in one or two lines with the link. It still asks what to start with when the request is open, such as "Where do I start?". It no longer names medical records among its examples, and `progress-review` no longer mentions medication. The `saveslot` skill points to it for the same case.
- Listing: a new short description, long description and three example prompts that each start a tracker from an empty SaveSlot.

## 0.3.0

- Two more skills. `start-tracking` sets up a new kind of record: it looks for a table that already fits, drafts the smallest slot that holds what the user described, creates it only after they agree, and records the entries they already gave. `progress-review` builds a review, recap or plan on the user's records: totals from SQL for the period and the one before, against their budgets or targets, what the records do not cover, and one to three suggestions tied to the numbers. It only reads. The `saveslot` skill points to both.

## 0.2.0

- A fact the user mentions that fits one of their tables is recorded without asking first, and the reply says in one line what was recorded, so they can have it changed or undone. In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.

## 0.1.0

- First package: the SaveSlot MCP server with OAuth (CIMD), a `saveslot` skill, the listing, five positive and three negative review cases, and release notes.
