import { ApiError, handle, ok } from '@/lib/http'
import { isIsin } from '@/lib/fp/limits'
import { getSchemePlan } from '@/lib/fp/schemes'
import { consoleGuard } from '@/lib/fp/store'

// GET /api/admin/fp/scheme/<isin> — the fund's name and order limits on the cybrillapoa gateway
// ({ scheme: null } when FinPrim doesn't have the ISIN). Used by the console order forms.
type Ctx = { params: Promise<{ isin: string }> }

export const GET = handle(async (_req: Request, ctx: Ctx) => {
  await consoleGuard()
  const { isin } = await ctx.params
  if (!isIsin(isin)) throw new ApiError(400, 'invalid_isin', 'That doesn’t look like an ISIN (12 characters, e.g. INF109KC19T7)')
  return ok({ scheme: await getSchemePlan(isin) })
})
