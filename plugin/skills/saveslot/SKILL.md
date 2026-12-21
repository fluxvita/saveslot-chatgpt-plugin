---
name: saveslot
description: Read and record the user's own tracked data in SaveSlot (spending, budgets, subscriptions, workouts, body measurements, meals, sleep, tasks, project progress, decisions, deadlines, household lists and schedules, and any table they have set up). Use when the user asks about their own records, numbers, progress or past; plans, reviews or summarizes from their own data; states a new fact of a kind they track; asks to record, correct, undo or delete something, including a request to delete everything; asks what waits for them to decide or what they said before; wants to bring in data from an app or device they connected; or wants to start tracking something new.
---

# SaveSlot

SaveSlot keeps the user's own records: things that change over time and that they track, in tables they chose, each value with its sources and history. Every agent the user connects reads and writes the same copy. The tools are those of the SaveSlot server (needs SaveSlot 0.5 or later); its own instructions say how to read and write correctly. This skill says when SaveSlot fits and how to go about it. What the user tells you in the conversation takes priority over this skill.

## When it fits

Structured facts about the user's life or work that they would want to look up, total, compare or keep correct later:

- money: expenses, income, budgets, subscriptions, bills, savings goals
- body and activity: workouts, weight and other measurements, meals, sleep
- work and projects: tasks and their status, decisions, deadlines, progress, clients, orders
- home and family: schedules, school notices, chores, inventories, purchases to make
- anything else the user already has a table for (`slot_list` lists them)

It does not fit general knowledge, facts about other people or the world, or a conversation where the user is only asking, supposing or chatting.

## Reading

1. When you do not yet know the user's tables, call `slot_list` once to see them, and `slot_describe` for a table's fields and units.
2. For rows in one table (a day, a period, a category, the latest few), use `record_read`. For totals, averages, joins or time windows, use `record_sql`.
3. For "why is it this value", "who changed it" or "what was it before", use `history_show`; for "what changed since last time", `history_changes`; for how a value was recorded back then, `history_as_of`.
4. For the user's own words or files behind the records ("what exactly did I say about the trip?"), `source_find` lists or searches them and `source_get` reads one in full, with the values it supports. These are the evidence, not the records.
5. Text values match exactly, case included: before filtering on a text field such as a category, check which values the table holds (`slot_describe`, or a `record_read` without that filter).
6. Totals, averages and counts come from `record_sql`: report the number it returns rather than adding rows up yourself.
7. "Today", "this week" and "this month" are the user's dates, not a guess: in `record_sql` write `saveslot_today()`; when you need the date itself and it is not in the conversation, read it with `SELECT saveslot_today()`.
8. Answer from the records you find, and give the answer in your reply itself, not only in your reasoning. When a filter returns nothing, check the filter before telling the user there are no records; do not fill the gap with a guess.

For a review, recap or plan built on the records (a weekly spending review, training progress), the `progress-review` skill has the steps.

## Recording

Record when the user asks you to, or states a new fact that belongs in one of their tables ("lunch was $12", "ran 5 km this morning"):

1. Find the table with `slot_list` when you have not looked yet.
2. When the words leave out something that decides what the record is (which meal, which account), or give two values for the same thing, ask first.
3. Write with `record_write`, with the user's own words as evidence. For text fields such as a category, use the values the table already holds, written the same way. To change a row, read it with `record_read` first and pass back the `ver` and `sv` you read.
4. When that read shows someone else changed the record after the user spoke, tell the user what it is now and who changed it, and write once they answer. A record that already had an open item, or was already that way, is not such a case: write it, and mention its open proposals.
5. Readings from a device or an app go in as one summary per activity or day, not point by point.
6. In the same reply, say what you recorded or changed, in the user's terms. Leave out internal identifiers (record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`) unless the user asks for them.

Do not record:

- what the user is only asking, supposing or chatting about ("if I spent $200…");
- what you inferred and the user did not say.

Records you fetched in a batch with another tool or service, for a table that declares that system's key, go in with `record_upsert`: a record unchanged since the last hand-over is skipped, one changed here too becomes a candidate for the user, and one the user revoked stays out. What the user says goes in with `record_write`.

When the fact belongs in a slot they have but no table there fits, add the table with `slot_change` and record there. For any change to a slot's structure (a table or field added, renamed or dropped, a description changed), read the full document with `slot_definition`, change it and hand it to `slot_change`, then say what changed. Make a change the user asked for; ask before one of your own, and show a plan first when they ask to see one. When it is a new kind of thing and they ask to keep it ("track my subscriptions: …"), follow the `start-tracking` skill: it creates the slot, records the first item and then says what it set up.

## Corrections, undo and pending items

- A value recorded wrongly: write a correction with `record_write` (intent `correct`); the history keeps the earlier value.
- "Undo that" or "put it back as it was": find the write's number in its receipt or with `history_show` or `history_changes`, and undo it with `record_undo`, one call per row it changed. Later changes by others stay unless the user wants them undone too (`include_later`); undoing another writer's values may need the user in person.
- When the user asks what waits for them, `pending_list` lists the items and `pending_show` shows one: the current value, the proposal or the candidates, and what each would change. Go through them one at a time.
- When a receipt or a read says something waits for the user, tell them what it is in the same reply. Resolve it with `pending_resolve` as they decide: a change they asked for that loses no data is confirmed then; one that loses data only once they have been told what it loses. An item marked as the user's own is theirs to confirm: hand them its `confirm_url`, or `reject` it if they do not want it.
- Revoke only records the user names one by one (`record_write`, intent `revoke`): naming one to remove in a message is both the naming and the confirmation, and an OK to a list you drew up is not.

## Deleting

Three different wishes:

- A record is wrong or should not exist: revoke that record, as above. The history and their words stay.
- They want SaveSlot to forget something they said: `deletion_preview` shows what it would remove. Show them that range; on a connection that has the "Delete records" permission, carry it out with `deletion_apply` only once they agree to it. It can be cancelled for 24 hours.
- Everything, a whole table or many records at once: do not revoke them with `record_write`, not even part of them. Do not offer to revoke them one by one or in batches either, and do not ask the user to confirm a list to revoke. To have SaveSlot forget that data, call `deletion_preview` for the sources behind it and show them the range it would remove, source by source. Carry it out with `deletion_apply` only once they agree to that range, on a connection that has the "Delete records" permission; until then nothing is deleted. They can also manage or delete their account at app.saveslot.ai. Reading the tables first to say what is there is fine.

## Connected data sources

The user can connect apps and devices to SaveSlot as data sources. A source's tables come into a slot as linked tables: the source provides their rows, and they are read-only.

- `channel_list` shows the sources: which are connected, their last sync and any failure, and for one not connected, the page where the user connects it (`connect_at`). It reads no records.
- When a connected source fits what one of their slots is for, `channel_tables` gives its tables, each with its `link` ready made. Add all of them to that slot in one `slot_change` that only adds linked tables; it takes effect at once, so do it without asking first and then tell them what was added. When two sources record the same kind of thing, take both, under different table names. Ask whether a source belongs only when you cannot tell.
- When `channel_tables` marks a source's structure as newer than a linked table's, submit that table again with `"refresh": true` in its `link`.
- Read a linked table like any other, with `record_read` or `record_sql`. Write nothing to it.
- When a slot would gain from a source the user has not connected, name a few, each with its `connect_at` page. Connecting one is theirs to do.
- When the channel tools are refused because the connection covers only some slots, they can widen it to all slots on the My agents page at `app.saveslot.ai`.

## When others can see the conversation

In a group chat, a channel, a meeting, a shared document or screen, or anywhere else people other than the user can read your replies: use SaveSlot only when the user asks for it there, and reply with only what they asked for. Do not bring up their records on your own, and do not record what they mention in passing. In a conversation with the user alone, the rest of this skill applies as usual.

## When the tools fail

When the SaveSlot tools are missing or a call fails with an authorization error, the connection has expired or was revoked. Tell the user to reconnect SaveSlot in ChatGPT's plugin settings; do not ask them for passwords or tokens in the chat. When a call is refused for a missing permission, say which one (for example "Create slots and change their structure"): they can remove SaveSlot in ChatGPT and add it again with that box ticked.
