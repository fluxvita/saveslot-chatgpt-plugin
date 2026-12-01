# Tool annotations and their justifications

Final submission needs explicit `readOnlyHint`, `destructiveHint` and `openWorldHint` on every tool of the MCP server, and a justification for each value, entered in the dashboard ([submission errors](https://developers.openai.com/plugins/deploy/submission-errors): `annotations_required`, `justification_required`). The dashboard shows the values the server advertises; a justification explains them and does not override them. If a value below differs from what the server advertises, change the server, deploy it and rescan before submitting.

Rules applied ([remote MCP review requirements](https://developers.openai.com/plugins/deploy/app-review)):

- `readOnlyHint: true` only when the tool strictly reads.
- `destructiveHint: true` when the tool can delete or overwrite, even in only some modes. Being able to undo an action does not, by itself, justify `false`.
- `openWorldHint: false` when the tool is limited to the user's own account, even though the service is hosted elsewhere.

All nine tools act only on the SaveSlot account the user connected, so every tool has `openWorldHint: false`.

| Tool | readOnly | destructive | openWorld |
| --- | --- | --- | --- |
| `saveslot_catalog` | true | false | false |
| `saveslot_query` | true | false | false |
| `saveslot_sql` | true | false | false |
| `saveslot_history` | true | false | false |
| `saveslot_sources` | true | false | false |
| `saveslot_pending` | true | false | false |
| `saveslot_write` | false | true | false |
| `saveslot_resolve` | false | true | false |
| `saveslot_schema_draft` | false | true | false |

## Justifications

**saveslot_catalog**
- Read-only: lists the slots, tables, fields and units of the connected account; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**saveslot_query**
- Read-only: reads rows of one table by conditions and time; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**saveslot_sql**
- Read-only: runs a single SELECT over the user's own tables. The server accepts one read-only statement only and rejects anything that writes. It is not a general executor: it cannot call other services, change data or run other statements.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**saveslot_history**
- Read-only: shows how a value came to be (its changes, who made them, the evidence); it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**saveslot_sources**
- Read-only: lists and reads the source records (the user's words, tool results) that writes recorded; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**saveslot_pending**
- Read-only: lists the items waiting for the user (conflicts, changes awaiting confirmation) and shows one in detail; it changes nothing.
- Not destructive: it only reads.
- Not open-world: it reads only the user's own SaveSlot account.

**saveslot_write**
- Not read-only: it creates, updates, corrects and revokes records in the user's account.
- Destructive: an update or correction replaces the current value, and a revoke removes a record from current results. Every change keeps its history and the words it came from, and can be reverted, but a write still overwrites the current value, so it is marked destructive. A write that would overwrite later recorded changes does not take effect at once: it waits as a pending item until the user confirms it. A version check (`ver`) refuses a change based on a stale read.
- Not open-world: it writes only to the user's own SaveSlot account and sends nothing elsewhere.

**saveslot_resolve**
- Not read-only: it resolves a pending item, which can apply a waiting change.
- Destructive: confirming an item can overwrite recorded values or apply a schema change such as renaming or dropping a table. The tool description tells the model to show the user the detail and resolve only after they agree.
- Not open-world: it acts only on the user's own SaveSlot account.

**saveslot_schema_draft**
- Not read-only: it creates a slot (tables, fields, units) or changes an existing one.
- Destructive: a change can rename or drop a table. Such changes do not take effect until the user confirms them as a pending item; a new slot takes effect when it is created, and the tool description tells the model to show the draft and submit it only after the user agrees.
- Not open-world: it acts only on the user's own SaveSlot account.
