import { referencesDb } from './db'
import { ApiError } from './http'

// Values from the `poa_references` database (built from the POA docs by master-db/, `npm run refs:seed`).
// Cached in memory for 10 minutes: these lists change only when master-db is re-seeded.
const cache = new Map<string, { at: number; rows: Record<string, unknown>[] }>()
const TTL_MS = 10 * 60 * 1000

export async function referenceRows(table: string): Promise<Record<string, unknown>[]> {
  if (!/^ref_[a-z0-9_]+$/.test(table)) throw new ApiError(400, 'bad_table', 'Unknown reference table')
  const hit = cache.get(table)
  if (hit && Date.now() - hit.at < TTL_MS) return hit.rows
  const db = await referencesDb()
  const exists = await db.listCollections({ name: table }, { nameOnly: true }).hasNext()
  if (!exists) throw new ApiError(404, 'unknown_table', `No reference table ${table}`)
  const rows = await db.collection(table)
    .find({}, { projection: { _id: 0, created_at: 0, updated_at: 0 } })
    .sort({ description: 1 }).toArray()
  cache.set(table, { at: Date.now(), rows })
  return rows
}

/** Throws a 400 if `value` is not an allowed api_value in the reference table (tables that have api_value). */
export async function assertAllowed(table: string, field: string, value: string | undefined | null) {
  if (value === undefined || value === null) return
  const rows = await referenceRows(table)
  if (!rows.some((r) => r.api_value === value)) {
    throw new ApiError(400, 'invalid_value', `${field} must be one of: ${rows.map((r) => r.api_value).join(', ')}`)
  }
}

/** Bank support for netbanking / eNACH, from ref_bank_master (IFSC prefix = first 4 letters). */
export async function bankSupport(ifsc: string) {
  const rows = await referenceRows('ref_bank_master')
  const row = rows.find((r) => r.ifsc_prefix === ifsc.slice(0, 4))
  return row
    ? { bank_name: row.description as string, netbanking_supported: row.netbanking_basket_orders as boolean, enach_supported: row.enach as boolean }
    : { bank_name: null, netbanking_supported: null, enach_supported: null }
}
