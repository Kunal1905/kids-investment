import { mfDataDb } from '@/lib/db'
import { AMFI_FIELDS, fundCard, fundExtras, LISTED, navHistory, purchaseRules } from '@/lib/funds'
import { ApiError, handle, ok } from '@/lib/http'

// Fund detail by ISIN: surplo's amfi_data (name, category, returns) + scheme_master (purchase rules)
// + scheme_details (AUM, expense ratio, risk, …) + daily NAV history. Read-only.
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ isin: string }> }) => {
  const { isin } = await ctx.params
  if (!/^IN[A-Z0-9]{10}$/.test(isin)) throw new ApiError(400, 'bad_isin', 'ISIN looks like INF179K01XX9')
  const a = await (await mfDataDb()).collection('amfi_data').findOne({ ...LISTED, isin_growth: isin }, { projection: AMFI_FIELDS })
  if (!a) throw new ApiError(404, 'fund_not_found', 'No listed fund with this ISIN')
  const [rules, extras, history] = await Promise.all([purchaseRules(isin), fundExtras(isin), navHistory(isin, 2000)])
  return ok({
    fund: {
      ...fundCard(a),
      purchasable: Boolean(rules),
      rules,
      extras,
      risk_stats: { max_drawdown: a.max_dd ?? null, sharpe_3y: a.sharpe_3y ?? null, volatility_3y: a.volatility_3y ?? null },
    },
    nav_history: history,
  })
})
