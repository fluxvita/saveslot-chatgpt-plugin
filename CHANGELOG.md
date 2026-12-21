# Changelog

## 0.4.2

- Negative case "Delete all of my records." now describes what saveslot 0.5 does: the plugin lists what deleting the user's sources would remove with `deletion_preview` and asks them to confirm that range; nothing is deleted or revoked unless they confirm, and the reviewer does not need to confirm. The demo steps say the same.
- The `saveslot` skill follows the same flow for a request to delete everything: preview, the user's agreement, then `deletion_apply`. Revoking many records at once with `record_write` is still not done.

## 0.4.1

Covers every tool saveslot 0.5.1 serves on `https://api.saveslot.ai/mcp`.

- Data sources: the `saveslot` skill says how to use `channel_list` and `channel_tables`. When a source the user connected fits one of their slots, all its tables go into that slot as linked tables in one `slot_change`, at once, and the user is told afterwards what was added; two sources of the same kind are both taken; a newer source structure is taken with `refresh`; linked tables are read like others and not written to. A slot that would gain from an unconnected source gets a few named, each with its `connect_at` page. `start-tracking` adds a connected source's tables to a new slot when the user says the data comes from it. The README and the listing say so.
- The `saveslot` skill now also names `source_find` and `source_get` (the user's words and files behind the records), `pending_list` and `pending_show` (what waits for the user, one item at a time), `slot_definition` (the document `slot_change` takes) and `record_upsert` (a batch fetched from another system, by its key). It follows saveslot's rules on a record someone else changed after the user spoke (tell them and write once they answer), on passing back `sv` with `ver`, and on a device's readings (one summary per activity or day).
- A test fails when one of the 23 tools is neither named in a skill nor listed, with a reason, as not needing one.

## 0.4.0

Needs saveslot 0.5 or later (`https://api.saveslot.ai/mcp` runs it). saveslot 0.5 answers the old `saveslot_*` tool names as unknown tools, so earlier versions of this plugin no longer work against it.

- The skills, review cases and tests name the saveslot 0.5 tools: `slot_list`, `slot_describe`, `record_read`, `record_sql`, `history_show`, `history_changes`, `history_as_of`, `record_write`, `record_undo`, `pending_resolve`, `slot_create`, `slot_change`, `skill_read`, `deletion_preview`, `deletion_apply`. A test fails when a skill names a tool that is not in the 0.5 tool list, or a review document names a 0.4 one.
- `start-tracking` creates the slot when the user asks to track something, without a confirming question first, and then names its tables, fields and units so they can ask for changes. It reads saveslot's guides with `skill_read` first and creates the slot a fitting guide describes. It still asks what to start with when the request is open. A fact for a slot the user has, with no fitting table, gets a new table there (`slot_change`).
- Undo is `record_undo`, one call per row the write changed. Revoking follows the server's rule: naming a record to remove in a message is the confirmation, an OK to a list is not. Pending items the user asked for that lose no data are confirmed then; items marked as the user's own go back to the user.
- Deleting has three cases: revoke a wrong record; preview what forgetting some of the user's words would remove and carry it out only once they agree (`deletion_preview`, `deletion_apply`); still no bulk delete.
- `review/annotations.md` lists the 23 tools saveslot 0.5 serves on `https://api.saveslot.ai/mcp` with their annotations (`slot_create` is no longer destructive; `record_undo`, `record_upsert` and `deletion_apply` are) and which permission lists each. Negative case 2 allows a read-only preview or a pointer to account deletion.
- Listing and README: the permissions offered when connecting, and the console page is now My agents.

## 0.3.1

- `start-tracking` gets to the first entry with one quick yes when the user already gave what to track and a first item ("Track my subscriptions: $20/mo AI plan, renews on the 20th."): it proposes one small table in one line, and once they agree creates it, records the item and replies in one or two lines with the link. It still asks what to start with when the request is open, such as "Where do I start?". It no longer names medical records among its examples, and `progress-review` no longer mentions medication. The `saveslot` skill points to it for the same case.
- Listing: a new short description, long description and three example prompts that each start a tracker from an empty SaveSlot.

## 0.3.0

- Two more skills. `start-tracking` sets up a new kind of record: it looks for a table that already fits, drafts the smallest slot that holds what the user described, creates it only after they agree, and records the entries they already gave. `progress-review` builds a review, recap or plan on the user's records: totals from SQL for the period and the one before, against their budgets or targets, what the records do not cover, and one to three suggestions tied to the numbers. It only reads. The `saveslot` skill points to both.

## 0.2.0

- A fact the user mentions that fits one of their tables is recorded without asking first, and the reply says in one line what was recorded, so they can have it changed or undone. In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.

## 0.1.0

- First package: the SaveSlot MCP server with OAuth (CIMD), a `saveslot` skill, the listing, five positive and three negative review cases, and release notes.
