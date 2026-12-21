---
name: start-tracking
description: >-
  Starts a new structured tracker in SaveSlot for subscriptions, workouts, meals, sleep, job
  applications, client follow-ups, projects, or any ongoing record. Use when the user asks to
  start tracking something new, logs a first item with no matching table yet, or has an empty
  SaveSlot.
license: Apache-2.0
---

# Start tracking something new

Sets up a clean, lightweight place in SaveSlot for a new kind of record so every AI agent the
user connects can read, update and review the same copy.

## Tools

- `slot_list`: see the existing slots and tables before creating anything new.
- `skill_read`: SaveSlot's guides to keeping a kind of record (subscriptions and bills, workouts,
  job search, clients, projects and more); list them, then read the one that fits.
- `slot_create`: create the new slot and its starter table(s).
- `slot_change`: add a table to a slot the user already has.
- `record_write`: log the first entry (or entries) the user already provided.
- `channel_list`, `channel_tables`: when the user says the data comes from an app or device they
  connected to SaveSlot, find that source and its tables.

## How it should feel

Make the first turn feel effortless and immediate—like a sharp assistant getting organized for
them, never like a database wizard. Speak everyday words in the user's language; leave out
column types, keys and schema syntax unless the user asks.

## Steps

1. **Check existing slots first.** Call `slot_list`. If an existing table already fits what the
   user described, record there directly instead of creating a duplicate. If a slot they have
   covers it but no table there fits, add the table with `slot_change` and record there.
2. **Look for a guide.** Call `skill_read` to list SaveSlot's guides. If one fits what the user
   described, read it and create the slot it describes. Otherwise draft the smallest slot that
   holds what they mentioned: one or two tables, only the fields needed, a one-sentence
   description of what it records and not, and units where there are quantities. When they say
   the data comes from an app or device they connected, look it up with `channel_list`; once the
   slot exists, add that source's tables to it as linked tables, as the `saveslot` skill's
   "Connected data sources" says, and name them among what was set up.
3. **Create it when they asked for it.** When the user asked to track this kind of thing or gave a
   first item to keep (for example, *"Track my subscriptions: $20/mo AI plan, renews on the
   20th"*), call `slot_create` and log their first entry with `record_write` in the same turn,
   without asking first. Ask first only when it is unclear they want it kept (a passing mention, a
   question, a supposition), or when the time zone is needed and unknown. Show a plan before
   creating only when they ask to see one.
4. **Ask only when the request is open-ended.** If the user has an empty SaveSlot and only says
   *"Hi"* or *"Where do I start?"*, reply in 1–2 friendly sentences offering 3–4 concrete starter
   ideas (subscriptions & renewals, workouts & meals, job applications, or client follow-ups)
   and ask which one they want to start with.
5. **Say what was set up, in 1–2 short lines.** Name the tracker, its tables, the fields in plain
   words and their units, and the first entry saved, so they can ask for changes—for example:
   *"Started a subscriptions tracker: one table of plans with name, price (USD a month) and
   renewal day. Saved your AI plan, $20, renews on the 20th."* Mention that they can see it at
   `app.saveslot.ai` and change anything by telling you, and suggest one natural follow-up (adding
   another item, pasting receipts or notes).

When `slot_create` is refused for a missing permission, say so plainly: they can remove SaveSlot in
ChatGPT and add it again with "Create slots and change their structure" ticked. When it is refused
because the connection covers only some slots, they can widen it to all slots on the My agents page
at `app.saveslot.ai`.

## Guardrails

- Record only facts the user actually stated—never invent renewal dates, prices, links, or
  submission statuses.
- Do not record hypotheticals, casual questions, or guesses.
- Keep SaveSlot focused on productivity and everyday personal tracking; do not solicit clinical
  or medical records.

## Examples

- "Track my subscriptions: $20/mo AI plan, renews on the 20th."
- "Start a workout log: ran a 5K in 28 minutes today."
- "Start a job tracker: applied for a Product role today."
- "My SaveSlot is empty. What can I start tracking?"

## Not for

- Adding to a table that already exists: use the `saveslot` skill directly.
- Reviewing trends or summaries across existing data: use `progress-review` or read tools.
