// Amount checks shared by the invest screen (live errors) and POST /api/orders (the real check).

export type AmountLimits = { min: number | null; max: number | null; multiple: number | null; first_purchase: boolean }

export function amountProblem(amount: number, l: AmountLimits): string | null {
  if (!Number.isInteger(amount) || amount <= 0) return 'Enter an amount in whole rupees'
  if (l.min && amount < l.min) return `The minimum for this fund is ₹${l.min.toLocaleString('en-IN')}`
  if (l.max && amount > l.max) return `The maximum for this fund is ₹${l.max.toLocaleString('en-IN')}`
  if (l.multiple && l.multiple >= 1 && amount % l.multiple !== 0) return `The amount must be a multiple of ₹${l.multiple}`
  return null
}
