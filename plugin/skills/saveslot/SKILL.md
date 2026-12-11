---
name: saveslot
description: Read and record the user's own tracked data in SaveSlot (spending, budgets, subscriptions, workouts, body measurements, meals, sleep, tasks, project progress, decisions, deadlines, household lists and schedules, and any table they have set up). Use when the user asks about their own records, numbers, progress or past; plans, reviews or summarizes from their own data; states a new fact of a kind they track; asks to record, correct, undo or delete something, including a request to delete everything; or wants to start tracking something new.
---

# SaveSlot

SaveSlot keeps the user's own records: things that change over time and that they track, in tables they chose, each value with its sources and history. Every agent the user connects reads and writes the same copy. The tools are the `saveslot_*` tools of the SaveSlot server; its own instructions say how to read and write correctly. This skill says when SaveSlot fits and how to go about it. What the user tells you in the conversation takes priority over this skill.

## When it fits

Structured facts about the user's life or work that they would want to look up, total, compare or keep correct later:

- money: expenses, income, budgets, subscriptions, bills, savings goals
- body and activity: workouts, weight and other measurements, meals, sleep
- work and projects: tasks and their status, decisions, deadlines, progress, clients, orders
- home and family: schedules, school notices, chores, inventories, purchases to make
- anything else the user already has a table for (`saveslot_catalog` lists them)

It does not fit general knowledge, facts about other people or the world, or a conversation where the user is only asking, supposing or chatting.

## Reading

1. When you do not yet know the user's tables, call `saveslot_catalog` once to see them.
2. For rows in one table (a day, a period, a category), use `saveslot_query`. For totals, averages, joins or time windows, use `saveslot_sql`.
3. For "why is it this value", "who changed it" or "what was it before", use `saveslot_history`.
4. Text values match exactly, case included: before filtering on a text field such as a category, check which values the table holds (`saveslot_catalog` with `level: "table"`, or a query without that filter).
5. Totals, averages and counts come from `saveslot_sql`: report the number it returns rather than adding rows up yourself.
6. "Today", "this week" and "this month" are the user's dates, not a guess: in `saveslot_sql` write `saveslot_today()`; when you need the date itself and it is not in the conversation, read it with `SELECT saveslot_today()`.
7. Answer from the records you find, and give the answer in your reply itself, not only in your reasoning. When a filter returns nothing, check the filter before telling the user there are no records; do not fill the gap with a guess.

For a review, recap or plan built on the records (a weekly spending review, training progress), the `progress-review` skill has the steps.

## Recording

Record when the user asks you to, or states a new fact that belongs in one of their tables ("lunch was $12", "ran 5 km this morning"):

1. Find the table with `saveslot_catalog` when you have not looked yet.
2. When the words leave out something that decides what the record is (which meal, which account), or give two values for the same thing, ask first.
3. Write with `saveslot_write`, with the user's own words as evidence. For text fields such as a category, use the values the table already holds, written the same way. To change a row, read it with `saveslot_query` first and pass back the `ver` you read.
4. In the same reply, say what you recorded or changed, in the user's terms. Leave out internal identifiers (record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`) unless the user asks for them.

Do not record:

- what the user is only asking, supposing or chatting about ("if I spent $200…");
- what you inferred and the user did not say.

When no table fits, tell the user. When they want to start tracking it, follow the `start-tracking` skill: when they already said what to track and gave a first item, it proposes a small table in one line and, once they say yes, creates it and records the item; otherwise it asks what they want to start with.

## Corrections, undo and pending items

- A value recorded wrongly: write a correction with `saveslot_write`; the history keeps the earlier value.
- "Undo that": find the write with `saveslot_history` and revert it with `saveslot_write`.
- When a receipt says a change awaits confirmation, or names a pending item, tell the user what it is in the same reply and resolve it with `saveslot_resolve` only after they say yes to it.
- Revoke only records the user names one by one, after they confirm the list.
- When the user asks to delete everything, a whole table or many records at once, do not call `saveslot_write`, not even for part of it: there is no bulk delete. Say so, offer to undo specific entries they name, and point them to app.saveslot.ai to manage their account. Do not offer to revoke them one by one or in batches either, and do not ask the user to confirm a list of everything to remove it: clearing their records is not something you do. Reading the tables first to say what is there is fine.

## When others can see the conversation

In a group chat, a channel, a meeting, a shared document or screen, or anywhere else people other than the user can read your replies: use SaveSlot only when the user asks for it there, and reply with only what they asked for. Do not bring up their records on your own, and do not record what they mention in passing. In a conversation with the user alone, the rest of this skill applies as usual.

## When the tools fail

When the SaveSlot tools are missing or a call fails with an authorization error, the connection has expired or was revoked. Tell the user to reconnect SaveSlot in ChatGPT's plugin settings; do not ask them for passwords or tokens in the chat.
