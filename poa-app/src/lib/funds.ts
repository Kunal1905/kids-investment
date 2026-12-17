import type { Document } from 'mongodb'
import { fundDetailsDb, fundsDb, mfDataDb } from './db'

// The same funds surplo shows on "Invest → Mutual Funds" (surplo: src/app/api/funds/list/route.ts):
//   1. mf_data.amfi_data where active = "yes" and empanelled is not "No"   (surplo lib/mf/shortTermListing.ts)
//   2. keep only ISINs that scheme_masters.scheme_master marks purchase_allowed = "Y"
// NAV history: mf_data.nav_data. Extra details: fund_details.scheme_details. All read-only.
// When ordering through POA, the fund is matched to POA's /on_search item by ISIN.

export const LISTED = { active: 'yes', empanelled: { $nin: ['No', 'no'] } }

// The purchasable ISIN set changes once a day at most, so it is cached for 10 minutes.
let purchasableCache: { at: number; isins: string[] } | null = null
export async function purchasableListedIsins(): Promise<string[]> {
  if (purchasableCache && Date.now() - purchasableCache.at < 10 * 60 * 1000) return purchasableCache.isins
  const listed = await (await mfDataDb()).collection('amfi_data')
    .find({ ...LISTED, isin_growth: { $nin: [null, ''] } }, { projection: { _id: 0, isin_growth: 1 } }).toArray()
  const isins = listed.map((r) => r.isin_growth as string)
  const ok = await (await fundsDb()).collection('scheme_master')
    .distinct('isin', { isin: { $in: isins }, purchase_allowed: { $in: ['Y', 'y'] } })
  purchasableCache = { at: Date.now(), isins: ok as string[] }
  return purchasableCache.isins
}

export const AMFI_FIELDS = {
  _id: 0, isin_growth: 1, scheme_code: 1, fund_name: 1, scheme_plan: 1, fund_house: 1, category: 1, sub_category: 1,
  scheme_type: 1, latest_nav: 1, latest_nav_date: 1, return_1m: 1, return_6m: 1, return_1y: 1, cagr_3y: 1, cagr_5y: 1,
  si_cagr: 1, inception_date: 1, max_dd: 1, sharpe_3y: 1, volatility_3y: 1,
} as const

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
export const planOf = (schemePlan: string | undefined) => (/direct/i.test(schemePlan ?? '') ? 'Direct' : 'Regular')

/** Repairs text saved with the wrong encoding in surplo's data, e.g. "Childrenâ€™s" → "Children’s". */
const MOJIBAKE: [string, string][] = [['â€™', '’'], ['â€˜', '‘'], ['â€œ', '“'], ['â€\u009d', '”'], ['â€“', '–'], ['â€”', '—'], ['Â ', ' ']]
export function cleanText<T>(v: T): T {
  if (typeof v !== 'string') return v
  return MOJIBAKE.reduce((s, [bad, good]) => s.split(bad).join(good), v as string).trim() as T
}

export function fundCard(a: Document) {
  return {
    isin: a.isin_growth as string,
    name: cleanText((a.scheme_plan as string) || (a.fund_name as string)),
    fund_name: cleanText(a.fund_name as string),
    fund_house: cleanText(a.fund_house ?? null),
    category: cleanText(a.category ?? null),
    sub_category: cleanText(a.sub_category ?? null),
    plan: planOf(a.scheme_plan),
    nav: num(a.latest_nav) !== null ? { value: a.latest_nav as number, date: (a.latest_nav_date as string) ?? null } : null,
    returns: {
      '1m': num(a.return_1m), '6m': num(a.return_6m), '1y': num(a.return_1y),
      '3y_cagr': num(a.cagr_3y), '5y_cagr': num(a.cagr_5y), since_inception_cagr: num(a.si_cagr),
    },
  }
}

/** Purchase rules from scheme_master. Several rows can share an ISIN; use the purchasable one with the lowest minimum. */
export async function purchaseRules(isin: string) {
  const rows = await (await fundsDb()).collection('scheme_master')
    .find({ isin, purchase_allowed: { $in: ['Y', 'y'] } })
    .project({ _id: 0, scheme_code: 1, min_purchase_amt: 1, addl_purchase_amt: 1, max_purchase_amt: 1, purchase_multiplier: 1,
      sip_flag: 1, swp_flag: 1, stp_flag: 1, switch_flag: 1, redemption_allowed: 1, min_redemption_amt: 1, exit_load: 1,
      lock_in_period: 1, purchase_cutoff_time: 1 })
    .toArray()
  if (!rows.length) return null
  const r = rows.sort((x, y) => (x.min_purchase_amt ?? Infinity) - (y.min_purchase_amt ?? Infinity))[0]
  return {
    min_purchase: num(r.min_purchase_amt), min_additional_purchase: num(r.addl_purchase_amt),
    max_purchase: num(r.max_purchase_amt) || null, purchase_multiple: num(r.purchase_multiplier),
    sip_available: rows.some((x) => x.sip_flag === 'Y'), swp_available: rows.some((x) => x.swp_flag === 'Y'),
    stp_available: rows.some((x) => x.stp_flag === 'Y'), switch_available: rows.some((x) => x.switch_flag === 'Y'),
    redemption_allowed: r.redemption_allowed === 'Y', min_redemption: num(r.min_redemption_amt),
    lock_in_days: num(r.lock_in_period) || null, cutoff_time: r.purchase_cutoff_time || null,
  }
}

/** AUM, expense ratio, risk, rating, benchmark, managers, exit load — when surplo has fetched them for this fund. */
export async function fundExtras(isin: string) {
  const doc = await (await fundDetailsDb()).collection('scheme_details').findOne({ $or: [{ isin }, { 'data.isin': isin }] })
  const d = (doc?.data ?? doc) as Document | null
  if (!d) return null
  const managers = Array.isArray(d.schemeFundManagers)
    ? d.schemeFundManagers.map((m: unknown) => (typeof m === 'string' ? m : (m as { name?: string })?.name)).filter(Boolean)
    : typeof d.schemeFundManagers === 'string' ? [d.schemeFundManagers] : []
  const rating = num(d.morningStarRating) ?? num(d.morningstarRating)
  return {
    aum_crore: d.aum ? Number(String(d.aum).replace(/,/g, '')) || null : null,
    expense_ratio: d.expenseRatio ? Number(d.expenseRatio) || null : null,
    risk: (d.schemeRisk as string) ?? null,
    rating,
    benchmark: (d.benchmarkIndex as string) ?? null,
    fund_managers: managers as string[],
    exit_load: (d.exitLoadMessage as string) ?? null,
    inception_date: (d.inceptionDate as string) ?? null,
  }
}

/** Last `limit` daily NAVs, oldest first (mf_data.nav_data, date is 'YYYY-MM-DD'). */
export async function navHistory(isin: string, limit = 365) {
  const rows = await (await mfDataDb()).collection('nav_data')
    .find({ isin }, { projection: { _id: 0, date: 1, nav: 1 } }).sort({ date: -1 }).limit(limit).toArray()
  return rows.reverse().map((r) => ({ date: r.date as string, value: r.nav as number }))
}

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
