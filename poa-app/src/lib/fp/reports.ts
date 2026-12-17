import { randomUUID } from 'node:crypto'
import type { ObjectId } from 'mongodb'
import { reportsDb } from '../db'
import type { FpResource } from './catalog'

// FinPrim "Other Reports" (https://fintechprimitives.com/docs/api/cybrillapoa/#report-object). A report answers
// { data: { columns: [...], rows: [[...], ...] }, filter_by }, each row a list of values in column order.
// Rows are saved in the report's own collection (fp_report_<name>) in the `poa_reports` database, one document per row,
// in one of two ways:
// - report.unique set (purchase list: `id`): one document per value (unique index on it), with MongoDB's own ObjectId
//   `_id`: { <columns>, created_at, updated_at }. A run adds rows not seen before and updates rows whose values
//   changed; unchanged rows are left alone. Nothing is stored twice.
// - otherwise: every run adds its rows, { run_id, ran_at, filters, row_no, user_id, <columns> }; older runs are kept.

type ReportResponse = { data?: { columns?: unknown; rows?: unknown }; filter_by?: unknown }
type Row = Record<string, unknown>

/**
 * Per-report changes to a row before it is saved. `raw` has every column FinPrim sent, including ones we don't store.
 * Purchase list: FinPrim sends `type` "purchase" for SIP instalments too; only `plan` (the SIP id) marks them. A row with
 * a plan is stored as type "sip", the name FinPrim's docs use for SIP instalments (transaction types list:
 * https://fintechprimitives.com/docs/api/cybrillapoa/#transaction-type-wise-amount-summary-report). Every other row
 * keeps FinPrim's own type.
 */
const ROW_FIXES: Record<string, (row: Row, raw: Row) => void> = {
  mf_purchase_list: (row, raw) => { if (raw.plan) row.type = 'sip' },
}
export type SavedRun = { run_id: string | null; row_count: number; inserted?: number; updated?: number; unchanged?: number }

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** Saves the rows FinPrim returned and says what was stored. */
export async function saveReportRun(resource: FpResource, response: unknown, userId: ObjectId | null): Promise<SavedRun | null> {
  if (!resource.report || !resource.collection) return null
  const r = (response ?? {}) as ReportResponse
  // Only the columns listed for the report in catalog.ts are kept; any other column FinPrim sends is not stored.
  const sent = Array.isArray(r.data?.columns) ? r.data.columns.map(String) : []
  const columns = resource.report.columns.map((c) => c.name)
  const fix = ROW_FIXES[resource.report.name]
  const rows = (Array.isArray(r.data?.rows) ? r.data.rows : []).map((values) => {
    const raw: Row = Object.fromEntries(sent.map((c, j) => [c, Array.isArray(values) ? values[j] ?? null : null]))
    const row: Row = Object.fromEntries(columns.map((c) => [c, raw[c] ?? null]))
    fix?.(row, raw)
    return row
  })
  const col = (await reportsDb()).collection(resource.collection)
  const now = new Date()

  const unique = resource.report.unique
  if (unique) {
    // Last row wins if FinPrim ever sends the same id twice in one answer.
    const byKey = new Map(rows.filter((d) => d[unique] != null).map((d) => [String(d[unique]), d]))
    const existing = new Map((await col.find({ [unique]: { $in: [...byKey.keys()] } }, { projection: { _id: 0 } }).toArray())
      .map((d) => [String(d[unique]), d]))
    let inserted = 0, updated = 0, unchanged = 0
    const ops = []
    for (const [key, doc] of byKey) {
      const old = existing.get(key)
      if (!old) { inserted++; ops.push({ insertOne: { document: { ...doc, created_at: now, updated_at: now } } }) }
      else if (columns.some((c) => !same(old[c], doc[c]))) { updated++; ops.push({ updateOne: { filter: { [unique]: key }, update: { $set: { ...doc, updated_at: now } } } }) }
      else unchanged++
    }
    if (ops.length) await col.bulkWrite(ops, { ordered: false })
    return { run_id: null, row_count: byKey.size, inserted, updated, unchanged }
  }

  const runId = randomUUID()
  const filters = r.filter_by && typeof r.filter_by === 'object' ? r.filter_by : {}
  const docs = rows.map((d, i) => ({ run_id: runId, ran_at: now, filters, row_no: i + 1, user_id: userId, ...d }))
  if (docs.length) await col.insertMany(docs)
  return { run_id: runId, row_count: docs.length }
}

export type ReportRun = { run_id: string; ran_at: Date; filters: Record<string, unknown>; row_count: number }

/** The latest saved runs of a report, newest first (reports without `unique`). */
export async function reportRuns(resource: FpResource, limit = 20): Promise<ReportRun[]> {
  if (!resource.collection || resource.report?.unique) return []
  return (await reportsDb()).collection(resource.collection).aggregate<ReportRun>([
    { $group: { _id: '$run_id', ran_at: { $first: '$ran_at' }, filters: { $first: '$filters' }, row_count: { $sum: 1 } } },
    { $sort: { ran_at: -1 } },
    { $limit: limit },
    { $project: { _id: 0, run_id: '$_id', ran_at: 1, filters: 1, row_count: 1 } },
  ]).toArray()
}

/** The rows of one saved run, in FinPrim's order, without the run fields. */
export async function reportRows(resource: FpResource, runId: string) {
  if (!resource.collection) return []
  return (await reportsDb()).collection(resource.collection)
    .find({ run_id: runId }, { projection: { _id: 0, run_id: 0, ran_at: 0, filters: 0, user_id: 0 } })
    .sort({ row_no: 1 }).toArray()
}

/** Every stored row of a `unique` report, most recently changed first. */
export async function reportStored(resource: FpResource) {
  if (!resource.collection) return []
  return (await reportsDb()).collection(resource.collection).find({}, { projection: { _id: 0 } }).sort({ updated_at: -1, created_at: -1 }).toArray()
}
