import { ageFrom, PROOF_FIELD } from './nominee'

// folio_defaults on an MF investment account: the email, phone, address, payout bank account and nominee FinPrim uses
// for the account's orders and new folios. https://fintechprimitives.com/docs/api/cybrillapoa/#create-an-mf-investment-account
//   nomineeN_identity_proof_type          "Mandatory if the nominee is not a minor"
//   nomineeN_guardian_identity_proof_type "Mandatory if the nominee is a minor"
//   "The respective proof number should be specified in the mentioned related_party for the proof type given here"
// For now one nominee per account, at 100% (nominee2 / nominee3 are not shown or sent).

type Values = Record<string, string | File | undefined>
type Row = Record<string, unknown>
export type FolioOption = { value: string; label: string; id?: string; profile?: string; row?: Row }
type Options = Record<string, FolioOption[]>

const K = (name: string) => `folio_defaults.${name}`
const str = (v: unknown) => (typeof v === 'string' ? v : '')

/** Attributes left out for now: nominees 2 and 3. */
export const FOLIO_HIDDEN = /^nominee[23]/
/** The folio_defaults attributes that hold one of the investor's own saved records, and the console page of each. */
export const CONTACT_REFS: Record<string, string> = {
  communication_email_address: 'email-addresses', communication_mobile_number: 'phone-numbers',
  communication_address: 'addresses', payout_bank_account: 'bank-accounts',
}
const NOMINEE_KEYS = ['nominee1_allocation_percentage', 'nominee1_identity_proof_type', 'nominee1_guardian_identity_proof_type', 'nominations_info_visibility']

export const isMinor = (party?: Row | null) => { const a = ageFrom(party?.date_of_birth); return a !== null && a < 18 }
/** The proof types this nominee has a number for: its own (pan, aadhaar_number…) or, for a minor, its guardian's. */
export function proofTypes(party?: Row | null): string[] {
  if (!party) return []
  const p = isMinor(party) ? 'guardian_' : ''
  return Object.entries(PROOF_FIELD).filter(([, field]) => party[`${p}${field}`]).map(([type]) => type)
}
/** Which proof-type attribute applies to this nominee. */
export const proofKey = (party?: Row | null) => (isMinor(party) ? 'nominee1_guardian_identity_proof_type' : 'nominee1_identity_proof_type')

/** The investor profile the account belongs to: primary_investor on Create, the loaded account's on Modify. */
export const folioProfile = (values: Values) => str(values.primary_investor) || str(values._primary_investor)

/** The saved nominee chosen as nominee1, if it is in our DB. */
export const chosenNominee = (values: Values, options: Options) =>
  (options['related-parties'] ?? []).find((o) => (o.id ?? o.value) === str(values[K('nominee1')]))?.row ?? null

/** Whether an attribute is shown: nominee details only once a nominee is chosen, and only the proof type that applies. */
export function folioShows(name: string, values: Values, options: Options): boolean {
  if (FOLIO_HIDDEN.test(name)) return false
  if (!NOMINEE_KEYS.includes(name)) return true
  if (!str(values[K('nominee1')])) return false
  if (name === 'nominee1_identity_proof_type' || name === 'nominee1_guardian_identity_proof_type') return name === proofKey(chosenNominee(values, options))
  return true
}

/** Changes when a nominee is picked: allocation 100, the proof type cleared (or picked if there is only one); all cleared on "Not set". */
export function onNomineePicked(nomineeId: string, options: Options): Values {
  const patch: Values = Object.fromEntries(NOMINEE_KEYS.map((k) => [K(k), '']))
  if (!nomineeId) return patch
  patch[K('nominee1_allocation_percentage')] = '100'
  const party = (options['related-parties'] ?? []).find((o) => (o.id ?? o.value) === nomineeId)?.row ?? null
  const types = proofTypes(party)
  if (types.length === 1) patch[K(proofKey(party))] = types[0]
  return patch
}

/** Changes when the primary investor is picked on Create: each contact with exactly one saved record for that profile is filled in. */
export function onInvestorPicked(profile: string, options: Options): Values {
  const patch: Values = { [K('nominee1')]: '', ...onNomineePicked('', options) }
  for (const [name, rk] of Object.entries(CONTACT_REFS)) {
    const mine = (options[rk] ?? []).filter((o) => o.profile === profile)
    patch[K(name)] = mine.length === 1 ? mine[0].id ?? mine[0].value : ''
  }
  return patch
}

/** Problems to fix before sending: the nominee's proof type (docs: mandatory), and a nominee with no proof number at all. */
export function folioErrors(values: Values, options: Options): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!str(values[K('nominee1')])) return errors
  const party = chosenNominee(values, options)
  if (party && !proofTypes(party).length) {
    errors[K('nominee1')] = `This nominee has no ${isMinor(party) ? 'guardian ' : ''}ID proof number. Add a PAN, Aadhaar, passport or driving licence on the Nominees page first.`
  } else if (!str(values[K(proofKey(party))])) {
    errors[K(proofKey(party))] = 'Required'
  }
  return errors
}

/** The chosen record's data, one line each, shown under the dropdown (which shows the id) so it can be checked. */
export function folioDetails(refKey: string, r: Row): string[] {
  const t = (x: unknown) => (typeof x === 'string' ? x.trim().replace(/,+$/, '') : x === undefined || x === null ? '' : String(x))
  const line = (...xs: unknown[]) => xs.map(t).filter(Boolean).join(', ')
  const phone = (p: unknown) => { const h = (p ?? {}) as Row; return h.number ? `${h.isd ? `+${t(h.isd)} ` : ''}${t(h.number)}` : '' }
  const addr = (a: unknown) => { const h = (a ?? {}) as Row; return [line(h.line1), line(h.line2), line(h.line3), line(h.city, h.state, h.postal_code), t(h.country)].filter(Boolean) }
  const proofs = (p: string) => Object.entries({ PAN: `${p}pan`, 'Aadhaar (last 4)': `${p}aadhaar_number`, Passport: `${p}passport_number`, 'Driving licence': `${p}driving_licence_number` })
    .filter(([, k]) => r[k]).map(([label, k]) => `${label}: ${t(r[k])}`)
  switch (refKey) {
    case 'email-addresses': return [t(r.email)].filter(Boolean)
    case 'phone-numbers': return [phone(r)].filter(Boolean)
    case 'addresses': return [...addr(r), r.nature ? `Type: ${t(r.nature)}` : ''].filter(Boolean)
    case 'bank-accounts': return [
      t(r.bank_name), r.account_number ? `Account no.: ${t(r.account_number)}` : '', r.ifsc_code ? `IFSC: ${t(r.ifsc_code)}` : '',
      r.type ?? r.account_type ? `Type: ${t(r.type ?? r.account_type)}` : '',
      r.primary_account_holder_name ? `Holder: ${t(r.primary_account_holder_name)}` : '', line(r.branch_name, r.branch_city) ? `Branch: ${line(r.branch_name, r.branch_city)}` : '',
    ].filter(Boolean)
    case 'related-parties': {
      const minor = isMinor(r)
      const age = ageFrom(r.date_of_birth)
      const p = minor ? 'guardian_' : ''
      return [
        line(r.name, r.relationship),
        r.date_of_birth ? `Born ${t(r.date_of_birth)}${age === null ? '' : ` · age ${age}`}${minor ? ' · minor' : ''}` : '',
        minor && r.guardian_name ? `Guardian: ${t(r.guardian_name)}` : '',
        ...proofs(p).map((x) => (minor ? `Guardian ${x}` : x)),
        r[`${p}email_address`] ? `${minor ? 'Guardian email' : 'Email'}: ${t(r[`${p}email_address`])}` : '',
        phone(r[`${p}phone_number`]) ? `${minor ? 'Guardian phone' : 'Phone'}: ${phone(r[`${p}phone_number`])}` : '',
        ...addr(r[`${p}address`]).slice(0, 4).map((x, i) => (i === 0 ? `${minor ? 'Guardian address' : 'Address'}: ${x}` : x)),
      ].filter(Boolean)
    }
    default: return []
  }
}
