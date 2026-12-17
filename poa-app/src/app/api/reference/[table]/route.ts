import { handle, ok } from '@/lib/http'
import { referenceRows } from '@/lib/references'

// Dropdown options for the app, e.g. GET /api/reference/ref_occupation (from the poa_references database).
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ table: string }> }) => {
  const { table } = await ctx.params
  return ok({ table, rows: await referenceRows(table) })
})
