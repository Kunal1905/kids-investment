// A fund's order limits on the cybrillapoa gateway, from FinPrim's Fund Scheme V2 lookup
// (GET /v2/mf_scheme_plans/cybrillapoa/:isin, https://fintechprimitives.com/docs/api/cybrillapoa/#fund-scheme-v2),
// and the checks every order / plan form runs against them. Pure: used by the console (to show the limits and
// stop the form) and by the API route (so an order below the minimum never reaches FinPrim).

export type Threshold = {
  type: string; frequency?: string
  amount_min?: number | null; amount_max?: number | null; amount_multiples?: number | null
  additional_amount_min?: number | null; additional_amount_max?: number | null; additional_amount_multiples?: number | null
  units_min?: number | null; units_max?: number | null; units_multiples?: number | null
  installments_min?: number | null; dates?: number[] | null
}
export type SchemePlan = {
  isin: string; active: boolean; type?: string; option?: string
  mf_scheme?: { name?: string }; mf_fund?: { name?: string }; thresholds: Threshold[]
}

/** Which ISIN field on each create form is checked against which threshold type. */
export const LIMIT_RULES: Record<string, { field: string; type: string; label: string }[]> = {
  purchases: [{ field: 'scheme', type: 'lumpsum', label: 'Lumpsum' }],
  redemptions: [{ field: 'scheme', type: 'withdrawal', label: 'Withdrawal' }],
  switches: [{ field: 'switch_out_scheme', type: 'switch_out', label: 'Switch out' }, { field: 'switch_in_scheme', type: 'switch_in', label: 'Switch in' }],
  'purchase-plans': [{ field: 'scheme', type: 'sip', label: 'SIP' }],
  'redemption-plans': [{ field: 'scheme', type: 'swp', label: 'SWP' }],
  'switch-plans': [{ field: 'switch_out_scheme', type: 'stp_out', label: 'STP out' }, { field: 'switch_in_scheme', type: 'stp_in', label: 'STP in' }],
}

export const isIsin = (v: unknown): v is string => typeof v === 'string' && /^IN[A-Z0-9]{10}$/.test(v.trim().toUpperCase())

const num = (v: unknown) => (v === undefined || v === null || v === '' ? null : Number(v))
const inr = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const NO_MAX = 999_999_999
/** True when `v` is a whole multiple of `m` (tolerant of float noise like 0.1 + 0.2). */
const isMultiple = (v: number, m: number) => m <= 0 || Math.abs(v / m - Math.round(v / m)) < 1e-6

/** The thresholds of one type; plans pick the row for their frequency. */
export function thresholdsFor(plan: SchemePlan, type: string) {
  return plan.thresholds.filter((t) => t.type === type)
}

/** One line per threshold row, for showing next to the form. */
export function describe(t: Threshold, additional = false): string {
  const min = additional && t.additional_amount_min != null ? t.additional_amount_min : t.amount_min
  const max = additional && t.additional_amount_max != null ? t.additional_amount_max : t.amount_max
  const mult = additional && t.additional_amount_multiples != null ? t.additional_amount_multiples : t.amount_multiples
  const parts = [
    t.frequency ? t.frequency.replace(/_/g, ' ') : '',
    min != null ? `min ${inr(min)}` : '',
    max != null && max < NO_MAX ? `max ${inr(max)}` : '',
    mult != null && mult > 0 && mult !== 0.01 ? `multiples of ${inr(mult)}` : '',
    t.units_min != null ? `or min ${t.units_min} units` : '',
    t.installments_min != null ? `at least ${t.installments_min} instalments` : '',
    t.dates?.length ? `dates ${t.dates[0]}–${t.dates[t.dates.length - 1]}` : '',
  ].filter(Boolean)
  return parts.join(', ')
}

/**
 * Checks a create body against the fund's limits. `plans` maps ISIN → the fund (null = not on the gateway).
 * Returns { field: message } for every problem; empty means the order is within the limits.
 */
export function checkLimits(resourceKey: string, body: Record<string, unknown>, plans: Record<string, SchemePlan | null | undefined>) {
  const errors: Record<string, string> = {}
  // First problem per field wins (switches check two funds against the same amount).
  const fail = (field: string, msg: string) => { errors[field] ??= msg }
  for (const rule of LIMIT_RULES[resourceKey] ?? []) {
    const isin = body[rule.field]
    if (!isIsin(isin)) continue
    const plan = plans[isin.trim().toUpperCase()]
    if (plan === undefined) continue // not looked up yet
    if (plan === null) { fail(rule.field, 'This ISIN is not available on the gateway, so it can’t be ordered'); continue }
    if (!plan.active) { fail(rule.field, 'This fund isn’t accepting orders on the gateway right now'); continue }

    let rows = thresholdsFor(plan, rule.type)
    if (!rows.length) { fail(rule.field, `${rule.label} isn’t allowed for this fund`); continue }
    const frequency = typeof body.frequency === 'string' ? body.frequency : ''
    if (rows.some((t) => t.frequency) && frequency) {
      const match = rows.filter((t) => t.frequency === frequency)
      if (!match.length) {
        fail('frequency', `${rule.label} frequency must be one of: ${rows.map((t) => t.frequency).join(', ')}`)
        continue
      }
      rows = match
    }
    const t = rows[0]
    // A purchase into an existing folio uses the "additional purchase" limits.
    const additional = rule.type === 'lumpsum' && Boolean(body.folio_number)
    const min = additional && t.additional_amount_min != null ? t.additional_amount_min : t.amount_min
    const max = additional && t.additional_amount_max != null ? t.additional_amount_max : t.amount_max
    const mult = additional && t.additional_amount_multiples != null ? t.additional_amount_multiples : t.amount_multiples

    const amount = num(body.amount)
    const units = num(body.units)
    if (amount !== null) {
      if (min != null && amount < min) fail('amount', `Minimum amount for ${rule.label} in this fund is ${inr(min)}`)
      else if (max != null && amount > max) fail('amount', `Maximum amount for ${rule.label} in this fund is ${inr(max)}`)
      else if (mult != null && !isMultiple(amount, mult)) fail('amount', `Amount must be in multiples of ${inr(mult)}`)
      else {
        // An amount that isn't one of the slider's positions was typed in the box (only allowed past the slider's end).
        const sl = amountSlider(resourceKey, body, plans)
        const onSlider = sl && amount <= sl.max && isMultiple(amount - sl.min, sl.step)
        if (sl && !onSlider && !isMultiple(amount, sl.typedMultiple)) fail('amount', `Type the amount in multiples of ${inr(sl.typedMultiple)}`)
      }
    } else if (units !== null) {
      if (t.units_min != null && units < t.units_min) fail('units', `Minimum is ${t.units_min} units`)
      else if (t.units_max != null && units > t.units_max) fail('units', `Maximum is ${t.units_max} units`)
    }
    const installments = num(body.number_of_installments)
    if (installments !== null && t.installments_min != null && installments < t.installments_min) {
      fail('number_of_installments', `At least ${t.installments_min} instalments for this fund`)
    }
    const day = num(body.installment_day)
    if (day !== null && t.dates?.length && !t.dates.includes(day)) {
      fail('installment_day', `Instalment day must be between ${t.dates[0]} and ${t.dates[t.dates.length - 1]}`)
    }
  }
  return errors
}

/**
 * What the form shows once the ISIN(s) are looked up: a placeholder inside each limited field
 * (e.g. Amount → "Min ₹5,000") and a hint line under some fields (none under Amount: its slider shows the range). The fund's name goes under its ISIN field.
 * For switches / STP (two funds, one amount) the stricter fund's limit is shown.
 */
export function limitHints(resourceKey: string, body: Record<string, unknown>, plans: Record<string, SchemePlan | null | undefined>) {
  const placeholders: Record<string, string> = {}
  const hints: Record<string, string> = {}
  let amountMin: number | null = null
  for (const rule of LIMIT_RULES[resourceKey] ?? []) {
    const isin = body[rule.field]
    if (!isIsin(isin)) continue
    const plan = plans[isin.trim().toUpperCase()]
    if (plan === undefined) { hints[rule.field] = 'Looking up this fund…'; continue }
    if (!plan) continue // checkLimits reports it as an error on the ISIN field
    hints[rule.field] = [plan.mf_scheme?.name, plan.type, plan.option].filter(Boolean).join(' · ')
    let rows = thresholdsFor(plan, rule.type)
    const frequency = typeof body.frequency === 'string' ? body.frequency : ''
    if (frequency && rows.some((t) => t.frequency === frequency)) rows = rows.filter((t) => t.frequency === frequency)
    if (!rows.length || !plan.active) continue
    const additional = rule.type === 'lumpsum' && Boolean(body.folio_number)
    const mins = rows.map((t) => (additional && t.additional_amount_min != null ? t.additional_amount_min : t.amount_min)).filter((x): x is number => x != null)
    const min = mins.length ? Math.min(...mins) : null
    if (min != null && (amountMin === null || min > amountMin)) amountMin = min
    const t = rows[0]
    if (t.units_min != null) placeholders.units = `Min ${t.units_min} units`
    const inst = Math.max(...rows.map((x) => x.installments_min ?? 0))
    if (inst > 0) { placeholders.number_of_installments = `Min ${inst}`; hints.number_of_installments = `At least ${inst} instalments` }
    if (t.dates?.length) placeholders.installment_day = `${t.dates[0]}–${t.dates[t.dates.length - 1]}`
    if (rows.some((x) => x.frequency) && !frequency) hints.frequency = `Allowed: ${[...new Set(thresholdsFor(plan, rule.type).map((x) => x.frequency))].join(', ')}`
  }
  if (amountMin !== null) placeholders.amount = `Min ${inr(amountMin)}`
  return { placeholders, hints }
}

/**
 * The Amount slider on the purchase (lumpsum) and SIP create forms. `typedMultiple`: an amount typed in the box
 * (past the slider's end) must be a multiple of this.
 */
export type AmountSlider = { min: number; max: number; step: number; typedMultiple: number }

/** The slider runs from the fund's minimum up to this many times the minimum (₹5,000 → ₹30,000). Larger amounts are typed. */
const SLIDER_SPAN = 6
const round2 = (n: number) => Math.round(n * 100) / 100
/** Rounds up to 1, 2 or 5 × a power of ten (e.g. 830 → 1,000; 140 → 200). */
const niceStep = (x: number) => {
  const p = 10 ** Math.floor(Math.log10(x))
  const f = x / p
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p
}

/**
 * Slider range for the Amount field, or null when the fund isn't known yet.
 * - starts at the fund's minimum;
 * - each step is a whole multiple of the fund's allowed multiple, rounded up to a round number near a fifth of the
 *   minimum (min ₹5,000, multiples of ₹1 → steps of ₹1,000: 5,000, 6,000, 7,000 … never 5,500);
 * - ends at SLIDER_SPAN × the minimum, or the fund's maximum if that is lower.
 * For SIPs it waits until the frequency is picked when the frequencies have different limits.
 * Typed amounts: multiples of the fund's additional-purchase minimum (₹1,000 → 31,000, 45,000 …). SIPs have no
 * additional minimum, so they use the slider's step.
 */
export function amountSlider(resourceKey: string, body: Record<string, unknown>, plans: Record<string, SchemePlan | null | undefined>): AmountSlider | null {
  const rule = (LIMIT_RULES[resourceKey] ?? []).find((r) => r.type === 'lumpsum' || r.type === 'sip')
  if (!rule) return null
  const isin = body[rule.field]
  if (!isIsin(isin)) return null
  const plan = plans[isin.trim().toUpperCase()]
  if (!plan || !plan.active) return null
  const frequency = typeof body.frequency === 'string' ? body.frequency : ''
  let rows = thresholdsFor(plan, rule.type)
  if (frequency) rows = rows.filter((t) => t.frequency === frequency)
  const additional = rule.type === 'lumpsum' && Boolean(body.folio_number)
  const pick = (t: Threshold) => ({
    min: additional && t.additional_amount_min != null ? t.additional_amount_min : t.amount_min,
    max: additional && t.additional_amount_max != null ? t.additional_amount_max : t.amount_max,
    mult: additional && t.additional_amount_multiples != null ? t.additional_amount_multiples : t.amount_multiples,
  })
  const limits = rows.map(pick)
  if (!limits.length || new Set(limits.map((l) => JSON.stringify(l))).size > 1) return null
  const { min, max, mult } = limits[0]
  if (min == null || min <= 0) return null
  const m = mult != null && mult > 0 ? mult : 1
  const step = round2(Math.ceil(round2(niceStep(min / 5) / m)) * m)
  const addMin = rule.type === 'lumpsum' ? rows[0].additional_amount_min : null
  const typedMultiple = addMin != null && addMin > 0 ? round2(Math.ceil(round2(addMin / m)) * m) : step
  let top = round2(min + step * Math.round((min * (SLIDER_SPAN - 1)) / step))
  if (max != null && max < top) top = round2(min + step * Math.floor((max - min) / step))
  return top > min ? { min, max: top, step, typedMultiple } : null
}
