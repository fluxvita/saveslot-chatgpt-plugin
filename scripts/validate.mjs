// Validates a plugin directory against the Agent Plugins 1.0.0 schemas and the rules OpenAI
// applies to a public directory submission (developers.openai.com/plugins/deploy/submission-errors;
// the error codes below are theirs).
//
// Usage: node scripts/validate.mjs [<plugin dir>] [--final]
//   <plugin dir>  defaults to ./plugin
//   --final       also require what final submission needs and the ZIP may leave out
//                 (the demo recording URL)

import { existsSync, lstatSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, normalize, resolve, sep } from 'node:path'
import Ajv2020 from 'ajv/dist/2020.js'
import { parse as parseYaml } from 'yaml'

const repo = resolve(import.meta.dirname, '..')

const CATEGORIES = [
  'Productivity', 'Creativity', 'Developer Tools', 'Business & Operations', 'Data & Analytics',
  'Communication', 'Education & Research', 'Security', 'Finance', 'Healthcare', 'Travel',
  'Entertainment', 'Other',
]
// Control characters, Unicode line and paragraph separators, and invisible formatting characters.
const INVISIBLE = '\\u007f\\u2028\\u2029\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2064\\ufeff'
const UNSUPPORTED = new RegExp(`[\\u0000-\\u001f${INVISIBLE}]`)
// The same, but a line break is allowed.
const MULTILINE_OK = new RegExp(`[\\u0000-\\u0009\\u000b-\\u001f${INVISIBLE}]`)

export function validate(dir, { final = false } = {}) {
  const errors = []
  const err = (code, detail) => errors.push(`${code}: ${detail}`)
  const read = (p) => readFileSync(join(dir, p), 'utf8')

  // --- Manifests -------------------------------------------------------------------------------
  if (!existsSync(join(dir, 'plugin.json'))) {
    err('plugin_manifest_missing', 'no plugin.json at the plugin root')
    return errors
  }
  let manifest
  try {
    manifest = JSON.parse(read('plugin.json'))
  } catch (e) {
    err('plugin_manifest_json_malformed', e.message)
    return errors
  }
  const ajv = new Ajv2020({ allErrors: true, strict: false })
  const schema = (name) => JSON.parse(readFileSync(join(repo, 'schemas', name), 'utf8'))
  const checkSchema = (name, value, label) => {
    const ok = ajv.validate(schema(name), value)
    if (!ok) for (const e of ajv.errors) err('schema', `${label}${e.instancePath} ${e.message}`)
  }
  checkSchema('plugin.schema.json', manifest, 'plugin.json')

  if (existsSync(join(dir, '.app.json'))) err('app_configuration_excluded', '.app.json must not be in a submission')
  if (existsSync(join(dir, 'hooks'))) err('lifecycle hooks', 'hooks/ makes the plugin ineligible for the public directory')
  for (const extra of ['.codex-plugin', '.claude-plugin', '.agent-plugin', '.mcp.json']) {
    if (existsSync(join(dir, extra))) err('manifest_normalized', `${extra} is ignored next to a portable plugin.json; remove it`)
  }

  const text = (value, code, { max, multiline = false, required = true, label }) => {
    if (value === undefined || value === null) {
      if (required) err(`${code}_missing`, `${label} is required`)
      return
    }
    if (typeof value !== 'string') return err(`${code}_wrong_type`, `${label} must be a string`)
    if (value.trim() === '') return err(`${code}_empty`, `${label} must be non-empty`)
    if ([...value].length > max) err(`${code}_too_long`, `${label} is ${[...value].length} characters, at most ${max}`)
    if ((multiline ? MULTILINE_OK : UNSUPPORTED).test(value) || (!multiline && value.includes('\n'))) {
      err(`${code}_character_unsupported`, `${label} has an unsupported character${multiline ? '' : ' or a line break'}`)
    }
  }
  const httpsUrl = (value, code, label, max, required) => {
    if (value === undefined) {
      if (required) err(`${code}_empty`, `${label} is required`)
      return
    }
    let u
    try {
      u = new URL(value)
    } catch {
      return err(`${code}_format`, `${label} is not a URL`)
    }
    if (u.protocol !== 'https:' || !u.host) err(`${code}_format`, `${label} must be an HTTPS URL`)
    if (u.username || u.password) err(`${code}_has_credentials`, `${label} must not contain credentials`)
    if (value.length > max) err(`${code}_too_long`, `${label} must be ${max} characters or fewer`)
  }

  // Package identity (final submission rules).
  const { name, version, description, author = {} } = manifest
  if (typeof name !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    err('plugin_name_format', 'name: at most 64 lowercase letters, digits and single hyphens')
  }
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(version) || version.length > 64) {
    err('plugin_version_not_semver', 'version must be a semantic version')
  }
  text(description, 'plugin_description', { max: 1024, multiline: true, label: 'description' })
  text(author.name, 'plugin_author_name', { max: 120, label: 'author.name' })
  if (author.email !== undefined) text(author.email, 'plugin_author_email', { max: 320, label: 'author.email' })
  if (author.url !== undefined) httpsUrl(author.url, 'plugin_author_url', 'author.url', 2048, true)
  if (manifest.homepage !== undefined) httpsUrl(manifest.homepage, 'plugin_homepage', 'homepage', 2048, true)
  if ((manifest.keywords ?? []).length > 25) err('keywords', 'at most 25 keywords for public distribution')

  // OpenAI extension.
  const openai = manifest.extensions?.['com.openai']
  if (typeof openai !== 'object' || openai === null) {
    err('plugin_interface_wrong_type', 'extensions["com.openai"] with an interface is required for the listing')
    return errors
  }
  for (const banned of ['apps', 'hooks']) if (banned in openai) err('app_configuration_excluded', `extensions["com.openai"].${banned} cannot be submitted`)
  const ui = openai.interface ?? {}
  text(ui.displayName, 'submission_display_name', { max: 30, label: 'interface.displayName' })
  if (typeof ui.displayName === 'string' && /\b(mcp|plugin)\b/i.test(ui.displayName)) {
    err('display_name', 'interface.displayName should be the product name, without "MCP" or "Plugin"')
  }
  text(ui.shortDescription, 'submission_subtitle', { max: 30, label: 'interface.shortDescription' })
  text(ui.longDescription, 'submission_description', { max: 4000, multiline: true, label: 'interface.longDescription' })
  text(ui.developerName, 'submission_developer_name', { max: 80, label: 'interface.developerName' })
  if (!CATEGORIES.includes(ui.category)) err('plugin_category_unknown', `interface.category must be one of ${CATEGORIES.join(', ')}`)
  const caps = ui.capabilities ?? []
  if (!Array.isArray(caps)) err('plugin_capabilities_wrong_type', 'interface.capabilities must be a list')
  else {
    if (caps.length > 20) err('plugin_capabilities_too_many', 'at most 20 capabilities')
    caps.forEach((c, i) => text(c, 'plugin_capability', { max: 120, label: `interface.capabilities[${i}]` }))
  }
  for (const [field, code] of [
    ['websiteURL', 'plugin_website_url'],
    ['supportURL', 'plugin_support_url'],
    ['privacyPolicyURL', 'plugin_privacy_policy_url'],
    ['termsOfServiceURL', 'plugin_terms_of_service_url'],
  ]) {
    httpsUrl(ui[field], code, `interface.${field}`, 1024, true)
  }
  const prompts = ui.defaultPrompt === undefined ? [] : [ui.defaultPrompt].flat()
  if (prompts.length > 3) err('plugin_default_prompt_too_many', 'at most three starter prompts')
  const seen = new Set()
  prompts.forEach((p, i) => {
    text(p, 'plugin_default_prompt', { max: 128, label: `interface.defaultPrompt[${i}]` })
    if (typeof p !== 'string') return
    if (/@\S/.test(p)) err('plugin_default_prompt_mention', `interface.defaultPrompt[${i}] must not @mention`)
    const key = p.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase()
    if (seen.has(key)) err('plugin_default_prompt_duplicate', `interface.defaultPrompt[${i}] repeats another prompt`)
    seen.add(key)
  })
  brandColor(ui.brandColor, '#FFFFFF', 'plugin_brand_color', err)
  brandColor(ui.brandColorDark, '#212121', 'plugin_brand_color_dark', err)

  // Icons.
  if (ui.logo === undefined) err('plugin_logo_path_missing', 'interface.logo (the primary icon) is required for submission')
  if (ui.composerIcon === undefined) err('plugin_composer_icon_path_missing', 'interface.composerIcon should be included')
  for (const field of ['logo', 'logoDark', 'composerIcon', 'composerIconDark']) {
    if (ui[field] !== undefined) checkImage(dir, ui[field], `interface.${field}`, err)
  }

  // Review and publication.
  const review = openai.review ?? {}
  for (const banned of ['test_credentials', 'reviewer_instructions']) {
    if (banned in review || banned in openai) err('review', `${banned} must not be in the package; enter it in the dashboard`)
  }
  const cases = review.test_cases ?? {}
  const positive = cases.positive ?? []
  const negative = cases.negative ?? []
  if (positive.length !== 5) err('test_cases', `exactly five positive test cases are required, found ${positive.length}`)
  if (negative.length !== 3) err('test_cases', `exactly three negative test cases are required, found ${negative.length}`)
  positive.forEach((c, i) => {
    text(c.description, 'test_case_description', { max: 4000, multiline: true, label: `positive[${i}].description` })
    text(c.prompt, 'test_case_prompt', { max: 4000, multiline: true, label: `positive[${i}].prompt` })
    text(c.tools_triggered, 'test_case_tools', { max: 4000, label: `positive[${i}].tools_triggered` })
    text(c.expected_behavior, 'test_case_expected', { max: 4000, multiline: true, label: `positive[${i}].expected_behavior` })
  })
  negative.forEach((c, i) => {
    text(c.description, 'test_case_description', { max: 4000, multiline: true, label: `negative[${i}].description` })
    text(c.prompt, 'test_case_prompt', { max: 4000, multiline: true, label: `negative[${i}].prompt` })
  })
  if (review.demo_recording_url !== undefined) httpsUrl(review.demo_recording_url, 'demo_recording_url', 'review.demo_recording_url', 2048, true)
  else if (final) err('demo_recording_url', 'review.demo_recording_url is required for final MCP submission')
  const publication = openai.publication ?? {}
  text(publication.release_notes, 'release_notes', { max: 4000, multiline: true, label: 'publication.release_notes' })
  for (const [locale, t] of Object.entries(publication.translations ?? {})) {
    if (t?.subtitle != null) text(t.subtitle, 'translation_subtitle', { max: 30, label: `translations.${locale}.subtitle` })
    if (t?.description != null) text(t.description, 'translation_description', { max: 4000, multiline: true, label: `translations.${locale}.description` })
  }
  if (publication.countries !== undefined) {
    if (!Array.isArray(publication.countries) || publication.countries.some((c) => !/^[A-Z]{2}$/.test(c))) {
      err('publication.countries', 'uppercase two-letter country codes')
    }
  }
  if (openai.onboardingSkill !== undefined && !existsSync(join(dir, openai.onboardingSkill))) {
    err('onboardingSkill', `${openai.onboardingSkill} does not exist`)
  }

  // --- MCP configuration -----------------------------------------------------------------------
  if (!existsSync(join(dir, 'mcp.json'))) err('mcp', 'mcp.json is required for a remote MCP plugin')
  else {
    let mcp
    try {
      mcp = JSON.parse(read('mcp.json'))
    } catch (e) {
      err('mcp_manifest_json_malformed', e.message)
    }
    if (mcp) {
      // The Agent Plugins schema has no `extensions` on a server, but OpenAI reads the server's
      // authentication from extensions["com.openai"] (developers.openai.com/plugins/build/plugins):
      // check the schema without it, and the OpenAI part below.
      const portable = structuredClone(mcp)
      for (const s of Object.values(portable.mcpServers ?? {})) if (s && typeof s === 'object') delete s.extensions
      checkSchema('mcp.schema.json', portable, 'mcp.json')
      const servers = Object.entries(mcp.mcpServers ?? {})
      if (servers.length !== 1) err('mcp', `plugin-level test cases need exactly one MCP server, found ${servers.length}`)
      for (const [serverName, s] of servers) {
        if (serverName.trim() === '') err('mcp_server_name_empty', 'a server name is empty')
        if (s.type !== 'streamable-http') err('mcp', `${serverName}: a public plugin uses a remote streamable-http server`)
        httpsUrl(s.url, 'mcp_url', `${serverName}.url`, 2048, true)
        if (s.headers && Object.keys(s.headers).length > 0) err('mcp_headers', `${serverName}: public submission rejects nonempty headers`)
        const auth = s.extensions?.['com.openai']?.auth
        if (!auth) err('mcp_auth', `${serverName}: declare extensions["com.openai"].auth`)
        else {
          if (!['none', 'oauth', 'mixed'].includes(auth.type)) err('mcp_auth', `${serverName}: the portal connects only none, oauth or mixed`)
          if (JSON.stringify(auth).includes('clientSecret')) err('mcp_auth', `${serverName}: clientSecret is not accepted in the package`)
          if (['dcr', 'cimd'].includes(auth.client?.mode) && 'clientId' in auth.client) {
            err('mcp_auth', `${serverName}: no clientId with client.mode ${auth.client.mode}`)
          }
          // The upload check asks for both even when OAuth discovery supplies them.
          if (auth.type !== 'none') {
            for (const key of ['authorizationUrl', 'tokenUrl']) {
              if (auth[key] === undefined) err('mcp_auth', `${serverName}: declare ${key} for OAuth (the portal asks for both authorizationUrl and tokenUrl)`)
              else httpsUrl(auth[key], 'mcp_auth', `${serverName}.auth.${key}`, 2048, true)
            }
          }
        }
      }
    }
  }

  // --- Skills ----------------------------------------------------------------------------------
  const skillsDir = join(dir, 'skills')
  const skillNames = new Set()
  if (!existsSync(skillsDir)) err('plugin_runtime_surface_missing', 'a public submission needs at least one skill under skills/')
  else {
    const entries = readdirSync(skillsDir, { withFileTypes: true })
    const dirs = entries.filter((e) => e.isDirectory())
    if (dirs.length === 0) err('plugin_runtime_surface_missing', 'a public submission needs at least one skill under skills/')
    for (const e of entries) if (!e.isDirectory()) err('skill_file_ignored', `skills/${e.name} is not a skill directory`)
    for (const d of dirs) {
      if (d.name.startsWith('.')) err('skill_directory_hidden', `skills/${d.name}`)
      const path = join(skillsDir, d.name, 'SKILL.md')
      if (!existsSync(path)) {
        err('skill_manifest_missing', `skills/${d.name}/SKILL.md`)
        continue
      }
      const body = readFileSync(path, 'utf8')
      const m = body.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
      if (!m) {
        err('skill_frontmatter_missing', `skills/${d.name}/SKILL.md must start with front matter between --- lines`)
        continue
      }
      let fm
      try {
        fm = parseYaml(m[1])
      } catch (e) {
        err('skill_frontmatter_yaml_malformed', `skills/${d.name}: ${e.message}`)
        continue
      }
      text(fm?.name, 'skill_name', { max: 64, label: `skills/${d.name} name` })
      text(fm?.description, 'skill_description', { max: 1024, label: `skills/${d.name} description` })
      if (m[2].trim() === '') err('skill_body_empty', `skills/${d.name}/SKILL.md has no instructions`)
      if (typeof fm?.name === 'string') {
        if (`${name}:${fm.name}`.length > 64) err('skill_identity_too_long', `${name}:${fm.name}`)
        if (skillNames.has(fm.name)) err('skill_identity_duplicate', fm.name)
        skillNames.add(fm.name)
      }
    }
  }
  return errors
}

function brandColor(value, against, code, err) {
  if (value === undefined) return
  if (typeof value !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(value)) return err(`${code}_format`, `${value} is not #RRGGBB`)
  if (contrast(value, against) < 2) err(`${code}_contrast`, `${value} has less than 2:1 contrast against ${against}`)
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

function checkImage(dir, path, label, err) {
  if (typeof path !== 'string' || path.trim() === '') return err('declared_asset_path_empty', label)
  if (!path.startsWith('./')) return err('branding_asset_path_missing_root_prefix', `${label} must start with ./`)
  const root = resolve(dir)
  const full = normalize(join(root, path))
  if (!full.startsWith(root + sep) || path.split('/').includes('..')) return err('declared_asset_path_unsafe', label)
  if (!existsSync(full)) return err('declared_asset_file_missing', `${label}: ${path}`)
  if (!lstatSync(full).isFile()) return err('declared_asset_not_regular_file', `${label}: ${path}`)
  if (statSync(full).size > 5 * 1024 * 1024) err('image_file_too_large', `${label} is over 5 MiB`)
  const ext = path.toLowerCase().match(/\.(png|jpe?g|webp|svg)$/)?.[1]
  if (!ext) return err('image_file_format_unsupported', `${label} must be .png, .jpg, .jpeg, .webp or .svg`)
  const buf = readFileSync(full)
  let size
  if (ext === 'png') {
    if (buf.toString('latin1', 1, 4) !== 'PNG') return err('raster_image_extension_content_mismatch', `${label} is not a PNG`)
    size = [buf.readUInt32BE(16), buf.readUInt32BE(20)]
  } else if (ext === 'svg') {
    const vb = buf.toString('utf8').match(/<svg\b[^>]*\bviewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/)
    if (!vb) return err('svg_dimensions_missing', `${label} needs a numeric viewBox`)
    size = [Number(vb[1]), Number(vb[2])]
  } else {
    return err('image_check', `${label}: only PNG and SVG are checked here; use PNG`)
  }
  if (size[0] !== size[1]) err('raster_image_not_square', `${label} is ${size[0]}×${size[1]}`)
  if (Math.min(...size) < 48) err('raster_image_dimensions_too_small', `${label} is smaller than 48×48`)
  if (Math.max(...size) > 4096) err('raster_image_dimensions_too_large', `${label} is larger than 4096×4096`)
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const final = args.includes('--final')
  const dir = resolve(args.find((a) => !a.startsWith('--')) ?? join(repo, 'plugin'))
  const errors = validate(dir, { final })
  if (errors.length > 0) {
    console.error(errors.join('\n'))
    console.error(`\n${errors.length} problem(s) in ${dir}${final ? ' (final submission rules)' : ''}.`)
    process.exit(1)
  }
  console.log(`Plugin OK${final ? ' for final submission' : ''}: ${dir}`)
}
