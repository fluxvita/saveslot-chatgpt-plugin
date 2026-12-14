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

// The tools the SaveSlot MCP server exposes (fluxvita/saveslot, packages/server/src/mcp/tools.ts).
const TOOLS = [
  'saveslot_catalog', 'saveslot_query', 'saveslot_sql', 'saveslot_history', 'saveslot_sources',
  'saveslot_pending', 'saveslot_write', 'saveslot_resolve', 'saveslot_schema_draft',
]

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

test('every skill names only SaveSlot tools', () => {
  // saveslot_today() and saveslot_now() are SQL functions of saveslot_sql, not tools.
  const sqlFunctions = ['saveslot_today', 'saveslot_now']
  for (const [name, text] of skills) {
    for (const [tool] of text.matchAll(/saveslot_[a-z_]+/g)) {
      if (!sqlFunctions.includes(tool)) assert.ok(TOOLS.includes(tool), `${name}: ${tool}`)
    }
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
  assert.match(start, /ask for a quick yes in one line/)
  assert.match(start, /As soon as they confirm, call `saveslot_schema_draft`/)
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
  assert.match(skill, /once they say yes, creates it/)
  assert.match(skill, /case included/)
  assert.match(skill, /Revoke only records the user names one by one/)
  assert.match(skill, /Leave out internal identifiers/)
})

test('the skill keeps the rules the cross-platform runs showed are needed', () => {
  // Each line answers a failure seen in a host: no offer to clear records one by one, no internal
  // identifiers in replies, totals from SQL, dates from the server, the answer in the reply.
  assert.match(skill, /Do not offer to revoke them one by one or in batches either/)
  assert.match(skill, /record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`/)
  assert.match(skill, /report the number it returns rather than adding rows up yourself/)
  assert.match(skill, /saveslot_today\(\)/)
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
