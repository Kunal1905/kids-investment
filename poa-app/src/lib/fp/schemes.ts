import { ApiError } from '../http'
import { fpRaw } from '../finprim'
import { checkLimits, isIsin, LIMIT_RULES, type SchemePlan } from './limits'

// Server side of the fund limits: looks a fund up on FinPrim (Fund Scheme V2) and keeps it for 10 minutes,
// so typing an ISIN and then placing the order costs one FinPrim call, not several.

const TTL = 10 * 60_000
const cache = new Map<string, { at: number; plan: SchemePlan | null }>()

/** The fund on the cybrillapoa gateway, or null when FinPrim doesn't have that ISIN (404). */
export async function getSchemePlan(isin: string): Promise<SchemePlan | null> {
  const key = isin.trim().toUpperCase()
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.plan
  const r = await fpRaw('GET', `/v2/mf_scheme_plans/cybrillapoa/${encodeURIComponent(key)}?expand=mf_scheme,mf_fund`)
  if (r.status === 404) { cache.set(key, { at: Date.now(), plan: null }); return null }
  if (r.status < 200 || r.status >= 300) throw new ApiError(502, 'finprim_unavailable', `Could not look up ${key} on FinPrim (HTTP ${r.status})`)
  const plan = r.data as SchemePlan
  cache.set(key, { at: Date.now(), plan })
  return plan
}

/**
 * Throws a 400 (with one message per field) when an order or plan body is outside its fund's limits.
 * Handles a single body and batch bodies ({ mf_purchases: [...] }).
 */
export async function assertWithinLimits(resourceKey: string, body: Record<string, unknown>) {
  const rules = LIMIT_RULES[resourceKey]
  if (!rules) return
  const items = Array.isArray(body.mf_purchases) ? (body.mf_purchases as Record<string, unknown>[]) : [body]
  const isins = [...new Set(items.flatMap((it) => rules.map((r) => it[r.field]).filter(isIsin).map((v) => v.trim().toUpperCase())))]
  const plans = Object.fromEntries(await Promise.all(isins.map(async (i) => [i, await getSchemePlan(i)] as const)))
  for (const [n, item] of items.entries()) {
    const errors = checkLimits(resourceKey, item, plans)
    if (Object.keys(errors).length) {
      const where = items.length > 1 ? ` (order ${n + 1})` : ''
      throw new ApiError(400, 'outside_scheme_limits', `${Object.values(errors)[0]}${where}`, errors)
    }
  }
}
