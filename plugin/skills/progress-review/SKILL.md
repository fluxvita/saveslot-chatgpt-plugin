---
name: progress-review
description: A review, recap or plan built on the user's own SaveSlot records, such as a weekly or monthly spending review against their budget, training progress, weight or sleep trends, habits kept, or open tasks on a project. Use when the user asks for a review, recap, check-in, progress report or a plan based on their own data.
---

# Review progress from the user's records

Builds a review or a plan on what the user recorded in SaveSlot, with the numbers and dates it rests on. It only reads: nothing is recorded or changed.

## Tools

- `slot_list`, `slot_describe`: which tables hold the records, their fields and units.
- `record_sql`: totals, averages, counts and comparisons between periods.
- `record_read`: the records behind a number, when the user wants to see them.
- `history_changes`: what changed since a point, for a check-in.

## Steps

1. **Settle the period.** Take it from the user's words; without one, use the last 7 days for a weekly check-in and the current month otherwise. In `record_sql`, `saveslot_today()` is the user's today.
2. **Find the tables** with `slot_list` and `slot_describe` that hold what the review is about. If none does, say so, and offer the `start-tracking` skill.
3. **Compute with `record_sql`**: the period's totals or averages, the same figures for the period before, and the user's own targets or budgets when a table holds them. Report the numbers it returns rather than adding rows up yourself. For "what changed since last time", `history_changes` lists the changes since a date or since the last read under the same `task`.
4. **Say what the records do not cover**: days with no entries, a table that stops early. A gap is not a zero.
5. **Advise from the records only.** One to three suggestions, each tied to a number above. For health or money decisions beyond the records, suggest a professional.

## Output

- A one-line headline with the main number for the period.
- Each table's figures with the period and the comparison: "Food: 1,240 this month, 180 over the 1,060 budget; last month 1,010."
- What the records do not cover.
- The suggestions.

## Examples

- "How did my spending go this month?"
- "Give me a weekly review of my training."
- "Am I sleeping better than last month?"
- "Plan next week's workouts from what I did this month."

## Not for

- A single number or record ("what did I spend on food today"): the `saveslot` skill answers it directly.
- Recording or correcting entries: the `saveslot` skill.
