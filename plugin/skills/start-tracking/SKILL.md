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

- `saveslot_catalog`: inspect existing Slots and tables before creating anything new.
- `saveslot_schema_draft`: create the new Slot and starter table(s).
- `saveslot_write`: log the first entry (or entries) the user already provided.

## How it should feel

Make the first turn feel effortless and immediate—like a sharp assistant getting organized for
them, never like a database wizard. Speak everyday words in the user's language; leave out
internal terms (table names, column types, schema syntax, storage keys) unless the user asks.

## Steps

1. **Check existing Slots first.** Call `saveslot_catalog`. If an existing table already fits what
   the user described, record there directly instead of creating a duplicate Slot.
2. **Start lean—1 to 2 tables max on day one.** Match recognized everyday workflows cleanly:
   - *Subscriptions & renewals*: one table for plans/bills (`name`, `amount`, `currency`,
     `frequency`, `next_payment`, `act_by`, `status`, `notes`) plus a deterministic monthly-burn
     summary if helpful.
   - *Workouts, meals & sleep*: one goal-shaped log table (`date`, activity/meal in the user's own
     words, key numbers, `basis` for estimates vs stated values).
   - *Job search*: one `job_applications` table (`company`, `role`, `status`, `date_applied`,
     `salary_range`, `next_step`, `jd_snapshot`).
   - *Clients & follow-ups*: `contacts` (with `company` inline) and `interactions` (tagging
     whether the next move is on the user or the contact).
   - *Projects & work*: `decisions` (what was decided, why, status) and `handoffs`.
   - *Anything else*: one minimal table with only the fields needed for what they mentioned.
3. **Create and log in one smooth flow when the user already gave a clear request and first item.**
   For example: *"Track my subscriptions: $20/mo AI plan, renews on the 20th"*, *"Start a workout
   log: ran a 5K in 28 minutes today"*, or *"Start a job tracker: applied for a Product role
   today."* Create the Slot with `saveslot_schema_draft` (using the user's time zone when known;
   ask their city only if needed and unknown), then immediately write their first entry with
   `saveslot_write`. Let the host handle its own confirmation prompt when required.
4. **Ask only when the request is open-ended.** If the user has an empty SaveSlot and only says
   *"Hi"* or *"Where do I start?"*, reply in 1–2 friendly sentences offering 3–4 concrete starter
   ideas (subscriptions & renewals, workouts & meals, job applications, or client follow-ups)
   and ask which one they want to start with.
5. **Confirm in 1–2 short lines.** Say plainly what tracker was started and what first entry was
   saved, include the `open` link (noting they can review tables anytime at `app.saveslot.ai` and
   tweak or correct anything simply by telling you in chat), and suggest one natural follow-up
   (e.g., adding another item or pasting receipts/notes).

When the connection does not have permission to create Slots, say so plainly and point them to
reconnect with table-creation permission on the Agents page at `app.saveslot.ai`.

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
