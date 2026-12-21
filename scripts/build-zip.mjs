// Builds the ZIP that is uploaded to platform.openai.com/plugins: the contents of plugin/ at the
// archive root. Then checks the archive the way the upload does (ZIP structure and limits,
// developers.openai.com/plugins/deploy/submission-errors), unpacks it and validates what came out.
//
// With --final it also checks that the logo is the one saveslot.ai publishes (see logoProblems).
//
// Usage: node scripts/build-zip.mjs [--final]   writes dist/saveslot-chatgpt-plugin-<version>.zip

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { validate } from './validate.mjs'

const repo = resolve(import.meta.dirname, '..')
const src = join(repo, 'plugin')
const final = process.argv.includes('--final')
const { version } = JSON.parse(readFileSync(join(src, 'plugin.json'), 'utf8'))
const out = join(repo, 'dist', `saveslot-chatgpt-plugin-${version}.zip`)

mkdirSync(join(repo, 'dist'), { recursive: true })
rmSync(out, { force: true })
// -X: no extra file attributes; -D: no directory entries; -r: recurse. Hidden files stay out.
execFileSync('zip', ['-X', '-D', '-r', '-q', out, '.', '-x', '.*', '*/.*'], { cwd: src })

const problems = []
const size = statSync(out).size
if (size > 100 * 1000 * 1000) problems.push('archive_too_large: over 100 MB')
const entries = execFileSync('unzip', ['-Z1', out], { encoding: 'utf8' }).split('\n').filter(Boolean)
if (entries.length === 0) problems.push('archive_empty')
if (entries.length > 5000) problems.push('archive_too_many_entries: over 5,000 entries')
const seen = new Set()
for (const e of entries) {
  if (e !== e.trim()) problems.push(`archive_member_path_has_outer_whitespace: ${e}`)
  if (e.includes('\\')) problems.push(`archive_member_path_has_backslash: ${e}`)
  if (e.startsWith('/')) problems.push(`archive_member_path_absolute: ${e}`)
  const segments = e.replace(/\/$/, '').split('/')
  if (segments.includes('')) problems.push(`archive_member_path_has_empty_segment: ${e}`)
  if (segments.includes('..')) problems.push(`archive_member_path_has_parent_segment: ${e}`)
  if (segments.length > 20) problems.push(`archive_member_path_too_deep: ${e}`)
  const key = e.normalize('NFC').toLowerCase()
  if (seen.has(key)) problems.push(`archive_member_path_normalization_collision: ${e}`)
  seen.add(key)
}
if (!entries.includes('plugin.json')) problems.push('plugin_manifest_missing: plugin.json is not at the archive root')
if (final) problems.push(...(await logoProblems()))

const unpacked = mkdtempSync(join(tmpdir(), 'saveslot-chatgpt-zip-'))
try {
  execFileSync('unzip', ['-q', out, '-d', unpacked])
  const usage = Number(execFileSync('du', ['-sk', unpacked], { encoding: 'utf8' }).split('\t')[0]) * 1024
  if (usage > 512 * 1024 * 1024) problems.push('archive_uncompressed_too_large: over 512 MiB')
  problems.push(...validate(unpacked, { final }))
} finally {
  rmSync(unpacked, { recursive: true, force: true })
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`ZIP OK: ${out.slice(repo.length + 1)} (${entries.length} files, ${size} bytes)`)
for (const e of entries) console.log(`  ${e}`)

// The directory and the composer show these icons, so a version that goes
// out must carry the current SaveSlot logo. saveslot.ai publishes it as its 512 px app icon; the
// package's logo.png must be that same file. Only the final build checks it: it needs the network.
async function logoProblems() {
  const url = 'https://saveslot.ai/icon-512.png'
  const fix = `copy ${url} to plugin/assets/logo.png, and the same mark without the ground to plugin/assets/icon.png`
  let site
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
    if (!res.ok) return [`logo: could not read ${url} (HTTP ${res.status}); retry when saveslot.ai answers`]
    site = Buffer.from(await res.arrayBuffer())
  } catch (e) {
    return [`logo: could not read ${url} (${e.message}); retry when saveslot.ai answers`]
  }
  const ours = readFileSync(join(src, 'assets/logo.png'))
  return ours.equals(site) ? [] : [`logo: plugin/assets/logo.png is not the current SaveSlot logo; ${fix}`]
}
