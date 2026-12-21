# Tool annotations and their justifications

Final submission needs explicit `readOnlyHint`, `destructiveHint` and `openWorldHint` on every tool of the MCP server, and a justification for each value, entered in the dashboard ([submission errors](https://developers.openai.com/plugins/deploy/submission-errors): `annotations_required`, `justification_required`). The dashboard shows the values the server advertises; a justification explains them and does not override them. If a value below differs from what the server advertises, change the server, deploy it and rescan before submitting.

Rules applied ([remote MCP review requirements](https://developers.openai.com/plugins/deploy/app-review)):

- `readOnlyHint: true` only when the tool strictly reads.
- `destructiveHint: true` when the tool can delete or overwrite, even in only some modes. Being able to undo an action does not, by itself, justify `false`.
- `openWorldHint: false` when the tool is limited to the user's own account, even though the service is hosted elsewhere.

Every tool acts only on the SaveSlot account the user connected, so every tool has `openWorldHint: false`. The values below are those SaveSlot 0.5 advertises (`tools/list` on `https://api.saveslot.ai/mcp`); the server also marks every write tool `idempotentHint: true`, since a retry with the same `idempotency_key` is not applied twice.

Which tools the scan lists depends on the permissions granted when connecting: every connection gets the read tools; "Write records" adds `record_write`, `record_undo`, `record_upsert` and `pending_resolve`; "Create slots and change their structure" adds `slot_create`, `slot_change`, `skill_read` and `pending_resolve`; "Delete records" adds `deletion_apply` and `pending_resolve` (to cancel a deletion). `channel_list` and `channel_tables` are listed where the server has data sources configured, as `https://api.saveslot.ai/mcp` has, to every connection. Connect with all four to scan all 23. The Artifact tools appear only once Artifacts ship and are not part of this submission.

| Tool | readOnly | destructive | openWorld | Listed with |
| --- | --- | --- | --- | --- |
| `slot_list` | true | false | false | every connection |
| `slot_describe` | true | false | false | every connection |
| `slot_definition` | true | false | false | every connection |
| `record_read` | true | false | false | every connection |
| `record_sql` | true | false | false | every connection |
| `history_show` | true | false | false | every connection |
| `history_as_of` | true | false | false | every connection |
| `history_changes` | true | false | false | every connection |
| `source_find` | true | false | false | every connection |
| `source_get` | true | false | false | every connection |
| `pending_list` | true | false | false | every connection |
| `pending_show` | true | false | false | every connection |
| `deletion_preview` | true | false | false | every connection |
| `channel_list` | true | false | false | every connection |
| `channel_tables` | true | false | false | every connection |
| `skill_read` | true | false | false | "Create slots and change their structure" |
| `record_write` | false | true | false | "Write records" |
| `record_undo` | false | true | false | "Write records" |
| `record_upsert` | false | true | false | "Write records" |
| `pending_resolve` | false | true | false | any of "Write records", "Create slots and change their structure", "Delete records" |
| `slot_create` | false | false | false | "Create slots and change their structure" |
| `slot_change` | false | true | false | "Create slots and change their structure" |
| `deletion_apply` | false | true | false | "Delete records" |

## Justifications

**slot_list**
- Read-only: lists the slots and tables of the connected account; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**slot_describe**
- Read-only: describes the fields, units and kind of some tables; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**slot_definition**
- Read-only: returns a slot's schema document (or a draft of it); it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**record_read**
- Read-only: reads rows of one table by conditions and time; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**record_sql**
- Read-only: runs a single SELECT over the user's own tables. The server accepts one read-only statement only and rejects anything that writes. It is not a general executor: it cannot call other services, change data or run other statements.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**history_show**
- Read-only: shows how one record came to be (each change, who made it, the evidence); it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**history_as_of**
- Read-only: shows the records as they were recorded at an earlier moment; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**history_changes**
- Read-only: lists the changes to a table or row over a stretch of time; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**source_find**
- Read-only: finds the source records (the user's words, tool results, files) that writes recorded; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**source_get**
- Read-only: reads one source record; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**pending_list**
- Read-only: lists the items waiting for the user (conflicts, changes awaiting confirmation, cancellable deletions); it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**pending_show**
- Read-only: shows one pending item in detail; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**deletion_preview**
- Read-only: previews what deleting some of the user's source data would remove; it deletes nothing. Carrying the deletion out is a separate tool, `deletion_apply`.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**channel_list**
- Read-only: lists the data sources the user's account can connect and their connection status; it reads no records and changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**channel_tables**
- Read-only: lists the tables one of the user's data sources offers, with their fields; it reads no records and changes nothing. The plugin's skill uses it to add a connected source's tables to one of the user's slots; the adding itself is `slot_change`.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**skill_read**
- Read-only: lists SaveSlot's own guides to keeping a kind of record, or reads one. The guides are static text shipped with SaveSlot; it reads no user data and changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only SaveSlot's own guides, through the user's connection, and sends nothing elsewhere.

**record_write**
- Not read-only: it inserts, updates, corrects and revokes records in the user's account.
- Destructive: an update or correction replaces the current value, and a revoke removes a record from current results. Every change keeps its history and the words it came from, and `record_undo` can take it back, but a write still overwrites the current value, so it is marked destructive. A write that would overwrite later recorded changes does not take effect at once: it waits as a pending item until the user confirms it. A version check (`ver`) refuses a change based on a stale read. It deletes no source data.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.

**record_undo**
- Not read-only: it undoes what one earlier write changed on one row.
- Destructive: undoing puts earlier values back in place of the current ones. Changes others made later stay unless the call asks to undo them too, and the undo itself keeps its history and can be undone.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.

**record_upsert**
- Not read-only: it adds or updates records fetched from another system, matched by that system's key. The plugin's skill uses it only for a batch fetched with another tool, never for what the user says (`record_write`).
- Destructive: an update replaces the current value of a matching record. A record changed in SaveSlot since it was last handed over becomes a candidate for the user instead of being overwritten, and records the user revoked are skipped.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.

**pending_resolve**
- Not read-only: it resolves a pending item as the user decided, which can apply a waiting change or cancel a deletion.
- Destructive: confirming an item can overwrite recorded values or put a rename or a dropped table into effect. Items marked as the user's own cannot be confirmed through it, only rejected; the tool description tells the model to resolve an item only as the user decided.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.

**slot_create**
- Not read-only: it creates a new slot (tables, fields, units) in the user's account.
- Not destructive: it only adds a new, empty slot; it cannot change or remove any existing slot, table or record. It takes effect at once, and its precondition tells the model to create a slot only when the user asked for it.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.

**slot_change**
- Not read-only: it changes an existing slot's schema.
- Destructive: a change can rename or drop a table or field. Additions (new tables and fields, descriptions, aliases) take effect at once; a rename or a dropped table does not take effect until the user confirms it as a pending item.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.

**deletion_apply**
- Not read-only: it carries out a deletion of the user's source data that `deletion_preview` showed.
- Destructive: it removes those words and every value that came from them, permanently after 24 hours; until then the user can cancel it. Its precondition tells the model to call it only after the user has seen the preview and agreed.
- Not open-world: it acts only on the user's own SaveSlot account and sends nothing elsewhere.
