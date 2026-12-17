// Writes data/<collection>.json for every collection in definitions.mjs (POA docs only).
//   node build-data.mjs
// Clears data/ first, so collections removed from definitions.mjs disappear from data/ too.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { collections } from './definitions.mjs'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), 'data')
mkdirSync(dataDir, { recursive: true })
for (const f of readdirSync(dataDir)) if (f.endsWith('.json')) rmSync(join(dataDir, f))

const names = new Set()
let total = 0
for (const c of collections) {
  if (names.has(c.name)) throw new Error(`Duplicate collection ${c.name}`)
  names.add(c.name)
  // Rows are stored in alphabetical order of their label (description).
  const documents = c.values.map((v) => {
    const { api_value, description, source_url, ...extra } = Array.isArray(v) ? { api_value: v[0], description: v[1] } : v
    // Tables whose docs give no API value store only the name (description).
    return { ...(api_value !== undefined ? { api_value } : {}), description, ...extra, source_url: source_url ?? c.sources[0] }
  }).sort((a, b) => a.description.localeCompare(b.description, 'en', { sensitivity: 'base', numeric: true }))
  const key = c.key ?? (documents.every((d) => d.api_value !== undefined) ? 'api_value' : 'description')
  if (key !== 'api_value' && documents.some((d) => d.api_value !== undefined)) throw new Error(`${c.name}: some rows have api_value, some don't`)
  if (documents.some((d) => d[key] === undefined)) throw new Error(`${c.name}: a row has no ${key}`)
  const dupes = documents.map((d) => d[key]).filter((v, i, a) => a.indexOf(v) !== i)
  if (dupes.length) throw new Error(`${c.name}: duplicate ${key} ${dupes.join(', ')}`)
  const meta = {
    collection: c.name, key, endpoints: c.endpoints, field: c.field, source_urls: c.sources,
    complete: c.complete ?? true, note: c.note ?? null,
  }
  writeFileSync(join(dataDir, `${c.name}.json`), JSON.stringify({ ...meta, documents }, null, 2) + '\n')
  console.log(`  ${c.name.padEnd(30)} ${documents.length}`)
  total += documents.length
}
console.log(`${collections.length} collections, ${total} rows`)
