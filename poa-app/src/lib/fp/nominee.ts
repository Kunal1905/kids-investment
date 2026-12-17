import type { FpField } from './sections.generated'

// Create a Related Party (nominee): which fields to ask for, from the nominee's age.
// https://fintechprimitives.com/docs/api/cybrillapoa/#create-a-related-party
//   18 or older → the nominee's own email, phone number, address and ID proof ("Can be given only if related party age > 18")
//   under 18    → the guardian's name, email, phone, address and ID proof ("Can be given only if related party age < 18")
// The docs' note: "Any one among the supported identity proofs should be collected for a related party (or guardian in case
// of minor related party) before attempting a new folio creation request." So one ID proof is asked for either way.
// The docs don't say which side exactly 18 falls on; it is treated as an adult here.

type Values = Record<string, string | File | undefined>

/** The ID proof types FinPrim names (folio_defaults nomineeN_identity_proof_type) → the related party field for its number. */
export const PROOF_FIELD: Record<string, string> = {
  pan: 'pan', aadhaar: 'aadhaar_number', passport: 'passport_number', driving_licence: 'driving_licence_number',
}

/** Whole years from a yyyy-mm-dd date of birth to today; null if the date isn't complete or is in the future. */
export function ageFrom(dob: unknown): number | null {
  if (typeof dob !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null
  const [y, m, d] = dob.split('-').map(Number)
  const now = new Date()
  const month = now.getMonth() + 1
  const age = now.getFullYear() - y - (month < m || (month === m && now.getDate() < d) ? 1 : 0)
  return age >= 0 ? age : null
}

/**
 * The Create fields for this nominee, all required: name, relationship and date of birth first; then, once the date of
 * birth gives an age, the nominee's own details (18+) or the guardian's (under 18), with one ID proof. The `_…identity_proof`
 * fields only pick which number to ask for and are not sent to FinPrim.
 */
export function nomineeFields(fields: FpField[], values: Values): FpField[] {
  const byName = new Map(fields.map((f) => [f.name, f]))
  const pick = (name: string) => { const f = byName.get(name); return f ? [{ ...f, required: 'y' as const }] : [] }
  const out = ['profile', 'name', 'relationship', 'date_of_birth'].flatMap(pick)
  const age = ageFrom(values.date_of_birth)
  if (age === null) return out
  const p = age >= 18 ? '' : 'guardian_'
  if (p) out.push(...pick('guardian_name'))
  out.push(...pick(`${p}email_address`), ...pick(`${p}phone_number`), ...pick(`${p}address`), ...pick(`_${p}identity_proof`))
  const proof = values[`_${p}identity_proof`]
  if (typeof proof === 'string' && PROOF_FIELD[proof]) out.push(...pick(`${p}${PROOF_FIELD[proof]}`))
  return out
}

