import type { NextRequest } from 'next/server'
import type { Document } from 'mongodb'
import { mfDataDb } from '@/lib/db'
import { AMFI_FIELDS, escapeRegex, fundCard, LISTED, purchasableListedIsins } from '@/lib/funds'
import { handle, ok } from '@/lib/http'

// Browse funds (no login or KYC needed) — the same list surplo shows, read-only from surplo's databases.
// GET /api/funds?q=flexi&category=Equity&sub_category=ELSS&amc=HDFC%20Mutual%20Fund&plan=Direct&sort=return_1y&page=1&limit=20
const SORTS: Record<string, Document> = {
  name: { fund_name: 1 },
  return_1y: { return_1y: -1 },
  cagr_3y: { cagr_3y: -1 },
  cagr_5y: { cagr_5y: -1 },
}

export const GET = handle(async (req: NextRequest) => {
  const p = req.nextUrl.searchParams
  const page = Math.max(1, Number(p.get('page')) || 1)
  const limit = Math.min(100, Math.max(1, Number(p.get('limit')) || 20))
  const isins = await purchasableListedIsins()

  const base: Document = { ...LISTED, isin_growth: { $in: isins } }
  const filter: Document = { ...base }
  // Search: every word must appear in the fund name, plan name or fund house (any order, any case).
  // "aditya birla mutual fund", "hdfc flexi", "sbi small cap direct" all work.
  const words = (p.get('q') ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 8)
  if (words.length) {
    filter.$and = words.map((w) => {
      const re = { $regex: escapeRegex(w), $options: 'i' }
      return { $or: [{ fund_name: re }, { scheme_plan: re }, { fund_house: re }] }
    })
  }
  if (p.get('category')) filter.category = p.get('category')
  if (p.get('sub_category')) filter.sub_category = p.get('sub_category')
  if (p.get('amc')) filter.fund_house = p.get('amc')
  if (p.get('plan') === 'Direct') filter.scheme_plan = { $regex: 'direct', $options: 'i' }
  if (p.get('plan') === 'Regular') filter.scheme_plan = { $not: /direct/i }
  const sort = SORTS[p.get('sort') ?? 'return_1y'] ?? SORTS.name

  const amfi = (await mfDataDb()).collection('amfi_data')
  const [total, rows, facets] = await Promise.all([
    amfi.countDocuments(filter),
    amfi.find(filter, { projection: AMFI_FIELDS }).sort({ ...sort, fund_name: 1 }).skip((page - 1) * limit).limit(limit).toArray(),
    page === 1
      ? Promise.all([amfi.distinct('category', base), amfi.distinct('fund_house', base)])
      : Promise.resolve(null),
  ])
  return ok({
    page, limit, total, has_more: page * limit < total,
    funds: rows.map(fundCard),
    ...(facets ? { facets: { categories: facets[0].filter(Boolean).sort(), fund_houses: facets[1].filter(Boolean).sort() } } : {}),
  })
})
