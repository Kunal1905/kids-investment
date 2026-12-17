import { ApiError, handle, ok } from '@/lib/http'
import { resourceByKey } from '@/lib/fp/catalog'
import { bankAccountsOfProfile, consoleGuard, savedOne, savedRows, toObjectId } from '@/lib/fp/store'
import { reportRows, reportRuns, reportStored } from '@/lib/fp/reports'

// GET /api/admin/fp/<resource>/saved[?user_id=…][&id=…] — the copies saved in our DB (all, one user's, or one object).
// GET /api/admin/fp/bank-accounts/saved?profile=invp_… — every bank account of that investor profile.
// Reports: report.unique → { rows: every stored row }; otherwise ?run_id=… → { runs (latest saved runs), run_id, rows (that run, or the latest one) }.
export const GET = handle(async (req: Request, ctx: { params: Promise<{ resource: string }> }) => {
  await consoleGuard()
  const resource = resourceByKey((await ctx.params).resource)
  if (!resource) throw new ApiError(404, 'unknown_resource', 'Unknown resource')
  const q = new URL(req.url).searchParams
  if (resource.report?.unique) {
    // One document per row (e.g. per purchase id): return them all, no runs.
    return ok({ runs: [], run_id: null, rows: await reportStored(resource), collection: resource.collection ?? null })
  }
  if (resource.report) {
    const runs = await reportRuns(resource)
    const runId = q.get('run_id') || runs[0]?.run_id || null
    return ok({ runs, run_id: runId, rows: runId ? await reportRows(resource, runId) : [], collection: resource.collection ?? null })
  }
  if (resource.collection === 'bank_accounts' && q.get('profile')) {
    return ok({ rows: await bankAccountsOfProfile(q.get('profile')!), collection: resource.collection })
  }
  if (q.get('id')) return ok({ row: await savedOne(resource, q.get('id')!), collection: resource.collection ?? null })
  return ok({ rows: await savedRows(resource, toObjectId(q.get('user_id'))), collection: resource.collection ?? null })
})
