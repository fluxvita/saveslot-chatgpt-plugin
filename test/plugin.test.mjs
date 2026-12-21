// The package itself: it passes the directory rules, its review cases and skill name only tools the
// SaveSlot server has, and the skill keeps to the plugin's trigger rules.

import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { contrast, validate } from '../scripts/validate.mjs'

const plugin = new URL('../plugin/', import.meta.url).pathname
const manifest = JSON.parse(readFileSync(join(plugin, 'plugin.json'), 'utf8'))
const openai = manifest.extensions['com.openai']
const skill = readFileSync(join(plugin, 'skills/saveslot/SKILL.md'), 'utf8')
const SKILLS = ['saveslot', 'start-tracking', 'progress-review']
const skills = SKILLS.map((name) => [name, readFileSync(join(plugin, `skills/${name}/SKILL.md`), 'utf8')])

// The tools SaveSlot 0.5 lists over MCP to a connection with read, write, schema and delete
// permissions (fluxvita/saveslot v0.5.1, packages/server/src/mcp/__golden__/tools-list-*.txt), plus
// the two listed only where linked tables are configured. record_lookup and the artifact_* tools
// are not served by 0.5.1, so a skill that names them fails here.
const TOOLS = [
  'slot_list', 'slot_describe', 'slot_definition',
  'record_read', 'record_sql',
  'history_show', 'history_as_of', 'history_changes',
  'source_find', 'source_get',
  'pending_list', 'pending_show', 'pending_resolve',
  'record_write', 'record_undo', 'record_upsert',
  'slot_create', 'slot_change',
  'deletion_preview', 'deletion_apply',
  'skill_read',
  'channel_list', 'channel_tables',
]
// The 0.4 names, answered as unknown tools by 0.5.
const OLD_TOOLS = /\bsaveslot_(catalog|query|sql|history|sources|pending|write|resolve|schema_draft|channels)\b/

// Every `name` in backticks that looks like a tool (group_action, lower case), minus the SQL
// functions of record_sql and the parameter values the skills spell out.
const NOT_TOOLS = new Set(['saveslot_today', 'saveslot_now', 'my_last_read', 'include_later', 'confirm_url', 'connect_at'])
const toolsNamed = (text) =>
  [...text.matchAll(/`([a-z]+_[a-z_]+)(?:\(\))?`/g)].map(([, name]) => name).filter((name) => !NOT_TOOLS.has(name))

test('the package passes the directory submission rules', () => {
  assert.deepEqual(validate(plugin), [])
})

test('the review cases name only SaveSlot tools', () => {
  for (const c of openai.review.test_cases.positive) {
    for (const tool of c.tools_triggered.split(',').map((t) => t.trim())) {
      assert.ok(TOOLS.includes(tool), `${c.description}: ${tool} is not a SaveSlot tool`)
    }
  }
})

test('every tool a skill names is in the saveslot 0.5 tool list', () => {
  for (const [name, text] of skills) {
    const named = toolsNamed(text)
    assert.ok(named.length > 0, `${name} names no tool`)
    for (const tool of named) assert.ok(TOOLS.includes(tool), `${name}: ${tool} is not a saveslot 0.5 tool`)
  }
})

// Tools no skill needs to name, each with the reason. Empty while every tool has a place in a skill;
// a tool added here needs a reason a reviewer can check.
const NOT_IN_SKILLS = new Map([])

test('every saveslot 0.5 tool is named in a skill, or listed with a reason as not needing one', () => {
  const named = new Set(skills.flatMap(([, text]) => toolsNamed(text)))
  for (const [tool, reason] of NOT_IN_SKILLS) {
    assert.ok(TOOLS.includes(tool), `${tool} is not a saveslot 0.5 tool`)
    assert.ok(reason.trim().length > 0, `${tool} needs a reason`)
    assert.ok(!named.has(tool), `${tool} is named in a skill; take it off NOT_IN_SKILLS`)
  }
  for (const tool of TOOLS) assert.ok(named.has(tool) || NOT_IN_SKILLS.has(tool), `no skill names ${tool}`)
})

test('the skill covers data sources as saveslot 0.5 describes them', () => {
  assert.match(skill, /## Connected data sources/)
  assert.match(skill, /Add all of them to that slot in one `slot_change` that only adds linked tables/)
  assert.match(skill, /do it without asking first and then tell them what was added/)
  assert.match(skill, /`connect_at`/)
  assert.match(skill, /Write nothing to it/)
  assert.match(skill, /tell the user what it is now and who changed it, and write once they answer/)
  assert.match(skill, /one summary per activity or day/)
  assert.match(skill, /What the user says goes in with `record_write`/)
})

test('no skill, review case or review document names a 0.4 tool', () => {
  const texts = [
    ...skills,
    ['plugin.json', JSON.stringify(manifest)],
    ...['annotations.md', 'submission.md', 'demo.md', 'test-account.md'].map((f) => [
      f, readFileSync(new URL(`../review/${f}`, import.meta.url), 'utf8'),
    ]),
  ]
  for (const [name, text] of texts) assert.doesNotMatch(text, OLD_TOOLS, name)
})

test('review/annotations.md has a row for every tool the hosted server lists', () => {
  const doc = readFileSync(new URL('../review/annotations.md', import.meta.url), 'utf8')
  const rows = new Map(
    [...doc.matchAll(/^\| `([a-z_]+)` \| (true|false) \| (true|false) \| (true|false) \|/gm)].map(([, t, ro, de, ow]) => [t, { ro, de, ow }]),
  )
  // The hosted server has data sources configured, so channel_list and channel_tables are listed too.
  assert.deepEqual([...rows.keys()].sort(), [...TOOLS].sort())
  for (const [tool, { ro, de, ow }] of rows) {
    assert.equal(ow, 'false', tool)
    if (ro === 'true') assert.equal(de, 'false', tool)
  }
  // The 0.5 values that changed from 0.4: creating a slot is not destructive, undoing is.
  assert.equal(rows.get('slot_create').de, 'false')
  for (const t of ['record_write', 'record_undo', 'record_upsert', 'pending_resolve', 'slot_change', 'deletion_apply']) {
    assert.equal(rows.get(t).de, 'true', t)
  }
})

test('package.json carries the same version as the plugin manifest', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.version, manifest.version, 'bump package.json and plugin/plugin.json together')
})

test('the package ships exactly the skills the saveslot skill points to', () => {
  const dirs = readdirSync(join(plugin, 'skills')).sort()
  assert.deepEqual(dirs, [...SKILLS].sort())
  for (const name of SKILLS.filter((n) => n !== 'saveslot')) assert.ok(skill.includes('`' + name + '` skill'), name)
})

test('the other skills keep to the trigger and agreement rules', () => {
  const [, start] = skills.find(([n]) => n === 'start-tracking')
  const [, review] = skills.find(([n]) => n === 'progress-review')
  assert.match(start, /call `skill_read` to list SaveSlot's guides/i)
  assert.match(start, /call `slot_create` and log their first entry with `record_write` in the same turn,\s+without asking first/)
  assert.match(start, /Name the tracker, its tables, the fields in plain\s+words and their units/)
  assert.doesNotMatch(start, /quick yes|As soon as they confirm/)
  assert.match(start, /Ask only when the request is open-ended/)
  assert.match(start, /Record only facts the user actually stated/)
  assert.match(start, /do not solicit clinical\s+or medical records/)
  assert.match(review, /It only reads: nothing is recorded or changed/)
  assert.match(review, /A gap is not a zero/)
  for (const [name, text] of skills) assert.doesNotMatch(text, /medication|blood pressure/i, name)
})

test('the skill says when SaveSlot fits without pressing the model', () => {
  // It describes when to use SaveSlot; it does not push the model to call it ("always", "must",
  // "prefer", "before you answer"), and it does not record guesses or hypotheticals.
  for (const word of ['always', 'must', 'prefer', 'before you answer']) {
    for (const [name, text] of skills) assert.doesNotMatch(text, new RegExp(`\\b${word}\\b`, 'i'), `${name} says "${word}"`)
  }
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /what you inferred and the user did not say/)
  assert.match(skill, /follow the `start-tracking` skill/)
  assert.match(skill, /it creates the slot, records the first item and then says what it set up/)
  assert.match(skill, /case included/)
  assert.match(skill, /Revoke only records the user names one by one/)
  assert.match(skill, /an OK to a list you drew up is not/)
  assert.doesNotMatch(skill, /after they confirm the list/)
  assert.match(skill, /Leave out internal identifiers/)
})

test('the skill keeps the rules the cross-platform runs showed are needed', () => {
  // Each line answers a failure seen in a host: no offer to clear records one by one, no internal
  // identifiers in replies, totals from SQL, dates from the server, the answer in the reply.
  assert.match(skill, /Do not offer to revoke them one by one or in batches either/)
  assert.match(skill, /record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`/)
  assert.match(skill, /report the number it returns rather than adding rows up yourself/)
  assert.match(skill, /saveslot_today\(\)/)
  assert.match(skill, /`deletion_apply` only once they agree/)
  assert.match(skill, /undo it with `record_undo`, one call per row it changed/)
  assert.match(skill, /give the answer in your reply itself/)
})

test('the skill stays out of shared conversations unless the user asks there', () => {
  assert.match(skill, /use SaveSlot only when the user asks for it there/)
})

test('the listing text and the skill name no other product', () => {
  const listing = JSON.stringify(openai.interface) + skills.map(([, text]) => text).join('\n')
  for (const name of ['Claude', 'Gemini', 'Notion', 'Grok', 'Copilot']) {
    assert.doesNotMatch(listing, new RegExp(`\\b${name}\\b`), name)
  }
})

test('the brand colors meet the contrast rule', () => {
  assert.ok(contrast(openai.interface.brandColor, '#FFFFFF') >= 2)
  assert.ok(contrast(openai.interface.brandColorDark, '#212121') >= 2)
})

// The validator catches what the upload would reject.
function broken(change) {
  const dir = mkdtempSync(join(tmpdir(), 'saveslot-chatgpt-'))
  cpSync(plugin, dir, { recursive: true })
  const m = structuredClone(manifest)
  const mcp = JSON.parse(readFileSync(join(plugin, 'mcp.json'), 'utf8'))
  change(m, mcp, dir)
  writeFileSync(join(dir, 'plugin.json'), JSON.stringify(m))
  writeFileSync(join(dir, 'mcp.json'), JSON.stringify(mcp))
  try {
    return validate(dir).join('\n')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
const ui = (m) => m.extensions['com.openai'].interface

test('the validator rejects listing text over the submission limits', () => {
  assert.match(broken((m) => { ui(m).displayName = 'SaveSlot: your records across agents' }), /submission_display_name_too_long/)
  assert.match(broken((m) => { ui(m).shortDescription = 'Two\nlines' }), /submission_subtitle_character_unsupported/)
  assert.match(broken((m) => { ui(m).displayName = 'SaveSlot MCP' }), /display_name/)
  assert.match(broken((m) => { ui(m).category = 'Health' }), /plugin_category_unknown/)
})

test('the validator rejects bad starter prompts', () => {
  assert.match(broken((m) => { ui(m).defaultPrompt = ['a', 'b', 'c', 'd'] }), /plugin_default_prompt_too_many/)
  assert.match(broken((m) => { ui(m).defaultPrompt = ['Ask @saveslot about lunch'] }), /plugin_default_prompt_mention/)
  assert.match(broken((m) => { ui(m).defaultPrompt = ['Same prompt', 'same  prompt'] }), /plugin_default_prompt_duplicate/)
})

test('the validator rejects a missing or non-HTTPS listing URL', () => {
  assert.match(broken((m) => { delete ui(m).supportURL }), /plugin_support_url_empty/)
  assert.match(broken((m) => { ui(m).privacyPolicyURL = 'http://saveslot.ai/privacy' }), /plugin_privacy_policy_url_format/)
})

test('the validator requires exactly five positive and three negative cases', () => {
  assert.match(broken((m) => { m.extensions['com.openai'].review.test_cases.positive.pop() }), /exactly five positive/)
  assert.match(broken((m) => { m.extensions['com.openai'].review.test_cases.negative.pop() }), /exactly three negative/)
  assert.match(broken((m) => { delete m.extensions['com.openai'].review.test_cases.positive[0].tools_triggered }), /tools_triggered/)
})

test('the validator keeps credentials out of the package', () => {
  assert.match(broken((m) => { m.extensions['com.openai'].review.test_credentials = 'x' }), /test_credentials/)
  assert.match(broken((_, mcp) => { mcp.mcpServers.saveslot.headers = { Authorization: 'Bearer x' } }), /mcp_headers/)
  assert.match(broken((_, mcp) => { mcp.mcpServers.saveslot.extensions['com.openai'].auth.client.clientSecret = 'x' }), /clientSecret/)
})

test('the validator requires the OAuth endpoints the portal asks for', () => {
  assert.match(broken((_, mcp) => { delete mcp.mcpServers.saveslot.extensions['com.openai'].auth.authorizationUrl }), /authorizationUrl/)
  assert.match(broken((_, mcp) => { delete mcp.mcpServers.saveslot.extensions['com.openai'].auth.tokenUrl }), /tokenUrl/)
})

test('the validator checks the icons', () => {
  assert.match(broken((m) => { ui(m).logo = 'assets/logo.png' }), /branding_asset_path_missing_root_prefix/)
  assert.match(broken((m) => { ui(m).logo = './assets/missing.png' }), /declared_asset_file_missing/)
  assert.match(broken((m, _, dir) => {
    writeFileSync(join(dir, 'assets/wide.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 48"/>')
    ui(m).composerIcon = './assets/wide.svg'
  }), /raster_image_not_square/)
})

test('the validator checks the manifest against the Agent Plugins schema', () => {
  assert.match(broken((m) => { m.unknownField = true }), /schema: plugin\.json must NOT have additional properties/)
  assert.match(broken((m) => { m.name = 'SaveSlot' }), /plugin_name_format/)
})
