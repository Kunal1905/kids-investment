'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, errorText } from '@/lib/client'
import { docLink, fieldsFor, pathParams, REFS, resourceByKey, type FpOp, type FpResource } from '@/lib/fp/catalog'
import { areaOf } from '@/lib/fp/nav'
import { labelFor } from '@/lib/fp/labels'
import { fromFinprim, validate, type FieldErrors } from '@/lib/fp/validate'
import { amountSlider, checkLimits, isIsin, limitHints, LIMIT_RULES, type SchemePlan } from '@/lib/fp/limits'
import { useConsole, type ConsoleUser } from './ConsoleShell'
import { DataTable } from './DataTable'
import { folioErrors, onInvestorPicked } from '@/lib/fp/folio'
import { nomineeFields } from '@/lib/fp/nominee'
import type { AccountKyc } from '@/lib/fp/kyc'
import { FieldForm, FOLIO_REFS, SUBFIELDS, toBody, type RefOptions, type Values } from './FieldForm'
import { JsonPanel, ResultPanel, type CallResult } from './JsonPanel'

type Row = Record<string, unknown>
const TABS = [['list', 'List'], ['create', 'Create'], ['modify', 'Modify'], ['fetch', 'Fetch'], ['action', 'Actions']] as const
type Tab = (typeof TABS)[number][0]

const firstArray = (d: unknown): Row[] => {
  if (Array.isArray(d)) return d as Row[]
  if (d && typeof d === 'object') {
    const o = d as Record<string, unknown>
    if (Array.isArray(o.data)) return o.data as Row[]
    const arr = Object.values(o).find(Array.isArray)
    if (arr) return arr as Row[]
  }
  return []
}
const labelOf = (r: Row) => [r.id ?? r.old_id, r.name ?? r.scheme ?? r.email ?? r.number ?? r.line1 ?? r.bank_name ?? r.mandate_type ?? r.method ?? r.license_code, r.state ?? r.status ?? r.mandate_status]
  .filter((x) => x !== undefined && x !== null && x !== '').join(' · ')

/** Values filled in for the acting user, so testing doesn't mean retyping the same PAN and phone. */
function prefill(resource: FpResource, op: FpOp, user: ConsoleUser | null, clientIp: string, refs: RefOptions): Values {
  const v: Values = {}
  const names = new Set(fieldsFor(resource, op).map((x) => x.name))
  const set = (k: string, val: string | null | undefined) => { if (names.has(k) && val) v[k] = val }
  if (op.kind === 'create') {
    if (resource.key === 'partners') { set('name', 'Aureva Wealth'); set('location', 'Mumbai') }
    if (resource.key === 'investor-profiles') {
      set('type', 'individual'); set('tax_status', 'resident_individual'); set('name', user?.name); set('pan', user?.pan)
      set('date_of_birth', user?.date_of_birth); set('country_of_birth', 'IN'); set('place_of_birth', 'IN'); set('use_default_tax_residences', 'false')
      set('ip_address', clientIp)
    }
    if (resource.key === 'phone-numbers') { set('isd', '91'); set('number', user?.phone); set('belongs_to', 'self') }
    if (resource.key === 'email-addresses') { set('email', user?.email); set('belongs_to', 'self') }
    if (resource.key === 'addresses') { set('country', 'IN'); set('nature', 'residential') }
    if (resource.key === 'related-parties') {
      // Hash parts: shown once the date of birth picks the nominee's or the guardian's details.
      v['phone_number.isd'] = '91'; v['guardian_phone_number.isd'] = '91'; v['address.country'] = 'IN'; v['guardian_address.country'] = 'IN'
    }
    if (resource.key === 'bank-accounts') {
      set('account_number', user?.bank?.account_number); set('ifsc_code', user?.bank?.ifsc_code)
      set('primary_account_holder_name', user?.name); set('type', user?.bank?.type === 'current' ? 'current' : 'savings')
    }
    if (resource.key === 'investment-accounts') set('holding_pattern', 'single')
    if (resource.key === 'mandates') { set('provider_name', 'CYBRILLAPOA'); set('mandate_type', 'UPI'); set('mandate_limit', '100000') }
    if (resource.key === 'payments') { set('provider_name', 'ONDC'); set('method', 'UPI'); set('upi', '{"type":"uri"}') }
  }
  set('user_ip', clientIp)
  set('gateway', 'ondc')
  for (const k of names) {
    const ref = REFS[k]
    if (ref && !v[k] && refs[ref.resource]?.[0]) v[k] = refs[ref.resource][0].value
  }
  // New investment account: fill the contacts this investor has exactly one of (folio_defaults).
  if (resource.key === 'investment-accounts' && op.kind === 'create' && v.primary_investor) Object.assign(v, onInvestorPicked(v.primary_investor as string, refs))
  return v
}

/** Saved ids of the resources an op's fields point to (profile → investor profiles, …), for pickers. */
function useRefOptions(resourceKeys: string[], userId: string | undefined) {
  const [refs, setRefs] = useState<RefOptions>({})
  const key = resourceKeys.join(',')
  useEffect(() => {
    let alive = true
    Promise.all(key.split(',').filter(Boolean).map(async (rk) => {
      const res = resourceByKey(rk)
      const value = Object.values(REFS).find((r) => r.resource === rk)?.value ?? 'id'
      const d = await api<{ rows: Row[] }>(`/api/admin/fp/${rk}/saved${userId ? `?user_id=${userId}` : ''}`).catch(() => ({ rows: [] as Row[] }))
      return [rk, d.rows.filter((r) => r[value] !== undefined && r[value] !== null).map((r) => ({ value: String(r[value]), id: r.id === undefined || r.id === null ? undefined : String(r.id), label: `${res?.label ?? rk}: ${labelOf(r)}`,
        profile: typeof r.profile === 'string' ? r.profile : undefined, row: r }))] as const
    })).then((pairs) => { if (alive) setRefs(Object.fromEntries(pairs)) })
    return () => { alive = false }
  }, [key, userId])
  return refs
}

async function run(resource: FpResource, op: FpOp, payload: { params?: Record<string, string>; query?: Record<string, string>; body?: unknown; file?: Values }, userId?: string) {
  if (op.input === 'form') {
    const form = new FormData()
    for (const [k, v] of Object.entries(payload.file ?? {})) if (v) form.append(k, v)
    if (userId) form.append('user_id', userId)
    return api<CallResult>(`/api/admin/fp/${resource.key}/${op.key}`, { form })
  }
  return api<CallResult>(`/api/admin/fp/${resource.key}/${op.key}`, { json: { ...payload, user_id: userId } })
}

/** Create / modify / action form for one op: path params, fields, raw JSON, Run, result. */
function OpRunner({ resource, op, onDone, initialId, savedIds }: {
  resource: FpResource; op: FpOp; onDone: () => void; initialId?: string; savedIds: { value: string; label: string }[]
}) {
  const { user, clientIp } = useConsole()
  const fields = useMemo(() => fieldsFor(resource, op), [resource, op])
  const refKeys = useMemo(() => [...new Set([...fields.map((x) => REFS[x.name]?.resource),
    // folio_defaults points at saved emails, phones, addresses, bank accounts and nominees.
    ...(fields.some((x) => x.name === 'folio_defaults') ? Object.values(FOLIO_REFS) : [])].filter(Boolean) as string[])], [fields])
  const refs = useRefOptions(refKeys, user?.id)
  const params = pathParams(op.path)
  const [values, setValues] = useState<Values | null>(null)
  const [ids, setIds] = useState<Record<string, string>>(initialId ? { id: initialId } : {})
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<CallResult | null>(null)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [info, setInfo] = useState('')
  // Values as loaded on Modify: only fields you change are sent (FinPrim rejects re-sending set-once fields).
  const [original, setOriginal] = useState<Values | null>(null)
  const limitRules = op.kind === 'create' ? LIMIT_RULES[resource.key] ?? [] : []

  // Fill defaults once the saved-id pickers have loaded (render-time, not in an effect).
  const refsReady = refKeys.every((k) => refs[k] !== undefined)
  if (values === null && refsReady) setValues(prefill(resource, op, user, clientIp, refs))
  const vals = values ?? {}
  const plans = useSchemePlans(limitRules.map((r) => vals[r.field]))
  // Nominee Create: the adult or guardian fields, from the date of birth (src/lib/fp/nominee.ts). Only these are checked and sent.
  const nominee = resource.key === 'related-parties' && op.kind === 'create'
  const shown = nominee ? nomineeFields(fields, vals) : fields
  // Checked as you type: an amount below the fund's minimum (or an ISIN the gateway doesn't have) is shown in red
  // straight away and Create stays disabled until it's fixed.
  const limitErrors = limitRules.length ? checkLimits(resource.key, vals as Record<string, unknown>, plans) : {}
  const limitUi = limitRules.length ? limitHints(resource.key, vals as Record<string, unknown>, plans) : { placeholders: {}, hints: {} }
  // Purchases and SIPs: the investor's KYC must be verified, or the AMC fails the order (pan_kyc_incomplete).
  const kycApplies = op.kind === 'create' && ['purchases', 'purchase-plans'].includes(resource.key)
  const kycAccount = kycApplies && typeof vals.mf_investment_account === 'string' && /^mfia_[a-z0-9]{8,}$/.test(vals.mf_investment_account.trim()) ? vals.mf_investment_account.trim() : null
  const { kyc, recheck } = useAccountKyc(kycAccount)
  const kycBlocks = kycApplies && kycAccount !== null && !kyc?.data?.verified
  const blocked = Object.keys(limitErrors).length > 0 || kycBlocks
  // Purchases and SIPs: an Amount slider for the chosen fund. It starts at the fund's minimum, so when a fund is
  // picked and Amount is empty, Amount is set to that minimum (once per fund, so clearing the box keeps it empty).
  const slider = limitRules.length ? amountSlider(resource.key, vals as Record<string, unknown>, plans) : null
  const sliderKey = slider ? `${slider.min}|${slider.max}|${slider.step}` : ''
  const [sliderFilled, setSliderFilled] = useState('')
  // The Amount box is read-only until the slider reaches its end; moving the slider back locks it again.
  const [amountTyping, setAmountTyping] = useState(false)
  if (slider && values && !vals.amount && sliderFilled !== sliderKey) {
    setSliderFilled(sliderKey)
    setAmountTyping(false)
    setValues((s) => ({ ...(s ?? {}), amount: String(slider.min) }))
  }
  const amountEditable = amountTyping || (slider !== null && Number(vals.amount) > slider.max)

  async function loadSaved() {
    if (!ids.id) return
    // Refresh our copy from FinPrim first, so the current state (e.g. under_review → pending) is what you edit.
    const fetchOp = resource.ops.find((o) => o.kind === 'fetch')
    if (fetchOp) await run(resource, fetchOp, { params: { id: ids.id } }, user?.id).catch(() => null)
    const d = await api<{ row: Row | null }>(`/api/admin/fp/${resource.key}/saved?id=${encodeURIComponent(ids.id)}`)
    if (!d.row) { setError('Not saved in our DB yet — Fetch it first'); return }
    const next: Values = { ...vals }
    for (const fl of fields) {
      const v = d.row[fl.name]
      if (v === undefined || v === null) continue
      if ((SUBFIELDS[fl.name] || fl.name === 'folio_defaults') && typeof v === 'object') {
        for (const [k, x] of Object.entries(v as Record<string, unknown>)) if (x !== null && x !== undefined) next[`${fl.name}.${k}`] = String(x)
        continue
      }
      next[fl.name] = typeof v === 'object' ? JSON.stringify(v) : String(v)
    }
    // Modify an investment account: its investor, so the folio dropdowns list that investor's records. Never sent.
    if (fields.some((f) => f.name === 'folio_defaults') && typeof d.row.primary_investor === 'string') next._primary_investor = d.row.primary_investor
    const original = { ...next }
    // Consent must use the investment account's folio-default mobile / email (FinPrim checks they match).
    if (fields.some((f) => f.name === 'consent') && typeof d.row.mf_investment_account === 'string'
      && !Object.values((d.row.consent ?? {}) as Record<string, unknown>).some(Boolean)) {
      const c = await api<{ isd_code: string | null; mobile: string | null; email: string | null }>(
        `/api/admin/fp/consent-contacts?account=${encodeURIComponent(d.row.mf_investment_account)}`).catch(() => null)
      if (c?.mobile) { next['consent.isd_code'] = c.isd_code ?? '91'; next['consent.mobile'] = c.mobile }
      if (c?.email) next['consent.email'] = c.email
    }
    setValues(next)
    setOriginal(original)
    setFieldErrors({}); setError('')
    setInfo(!fields.some((f) => f.name === 'consent') || !d.row.state ? ''
      : resource.key === 'purchases'
        ? `Current state: ${String(d.row.state)}. Purchases: send consent while the order is “pending”, then set State = confirmed in a second Modify (after the payment is created).`
        : `Current state: ${String(d.row.state)}. Send consent and State = confirmed together${/plan/.test(resource.key) ? ', once the plan is “review_completed”' : ''}.`)
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    // On Modify, only the fields that differ from the loaded values are checked and sent.
    const changed = op.kind === 'modify' && original
      ? new Set(fields.map((f) => f.name).filter((n) => n === 'id' || (vals[n] ?? '') !== (original[n] ?? '')
        || Object.keys({ ...vals, ...original }).some((k) => k.startsWith(`${n}.`) && (vals[k] ?? '') !== (original[k] ?? ''))))
      : undefined
    if (op.input === 'json' || op.input === 'form') {
      // The fund's minimum / maximum / multiples (FinPrim Fund Scheme V2) are checked with the other fields.
      const errs = { ...limitErrors, ...validate(shown, vals, changed), ...(fields.some((f) => f.name === 'folio_defaults') ? folioErrors(vals, refs) : {}) }
      setFieldErrors(errs)
      const n = Object.keys(errs).length
      if (n) { setResult(null); setError(`Fix the ${n} field${n === 1 ? '' : 's'} marked in red, then try again.`); return }
      if (changed && changed.size <= 1) { setResult(null); setError('Nothing changed yet — edit a field first.'); return }
      const consentSet = Object.keys(vals).some((k) => k.startsWith('consent.') && vals[k] && (!changed || vals[k] !== (original?.[k] ?? '')))
      const stateSet = Boolean(vals.state) && (!changed || changed.has('state'))
      // FinPrim's rules differ: lumpsum purchases take consent and state in separate requests;
      // plans, redemptions and switches need consent and state = confirmed in the same request.
      if (fields.some((f) => f.name === 'consent') && resource.key === 'purchases' && consentSet && stateSet) {
        setFieldErrors({ state: 'Leave State empty while sending consent; set it to confirmed in a second Modify' })
        setResult(null); setError('For purchases FinPrim won’t accept consent and state together. Send consent first, then confirm.'); return
      }
      if (fields.some((f) => f.name === 'consent') && resource.key !== 'purchases' && consentSet && !vals.state) {
        setFieldErrors({ state: 'Set State = confirmed — FinPrim needs it together with consent here' })
        setResult(null); setError('For this order type FinPrim needs consent and State = confirmed in the same request.'); return
      }
    }
    setBusy(true); setError(''); setResult(null)
    try {
      const body = op.input === 'json' ? toBody(changed ? shown.filter((f) => changed.has(f.name)) : shown, vals) : undefined
      const r = await run(resource, op, { params: ids, body, file: op.input === 'form' ? vals : undefined }, user?.id)
      setResult(r)
      if (r.status >= 400) {
        const mapped = fromFinprim(r.response)
        setFieldErrors(mapped)
        const n = Object.keys(mapped).length
        const msg = (r.response as { error?: { message?: string } } | null)?.error?.message ?? ''
        setError(n ? `FinPrim rejected ${n} field${n === 1 ? '' : 's'}, marked in red below.`
          : FP_MESSAGES[msg] ?? (/json parse/i.test(msg) || !msg
            ? 'FinPrim couldn’t read the request and didn’t say which field. Check dates (yyyy-mm-dd), numbers, lists and dropdown values.'
            : `FinPrim: ${msg.replace(/_/g, ' ')}`))
      } else if (changed) {
        setOriginal(vals)
      }
      onDone()
    } catch (err) {
      const failure = err as { code?: string; details?: unknown }
      if (failure?.code === 'outside_scheme_limits' && failure.details) setFieldErrors(failure.details as FieldErrors)
      setError(err instanceof Error && !('status' in err) ? err.message : errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const hasBody = op.input !== 'none' && op.input !== 'query'
  return (
    <form className="fpc-op" onSubmit={submit}>
      <OpHead op={op} />
      {(op.note || op.addGateway) && (
        <p className="dim small">
          {op.note}{op.note && op.addGateway ? ' ' : ''}
          {op.addGateway && `Gateway “ondc”${op.kind === 'create' && resource.fixedOnCreate ? ` and ${Object.entries(resource.fixedOnCreate).map(([k, v]) => `${labelFor(k).replace(/ \(.*\)$/, '')} = ${String(v)}`).join(', ')}` : ''} ${op.kind === 'create' && resource.fixedOnCreate ? 'are' : 'is'} added automatically.`}
        </p>
      )}
      {(params.length > 0 || (op.kind === 'modify' && params.length === 0)) && (
        <div className="fpc-fields">
          {params.map((p) => (
            <div key={p} className="fpc-field">
              <label htmlFor={`p-${p}`}>{p === 'id' ? idLabel(resource, op) : p}<span className="fpc-star">*</span></label>
              <input id={`p-${p}`} className="input" value={ids[p] ?? ''} list={`p-${p}-list`} placeholder="Pick a saved one or type"
                onChange={(e) => setIds((s) => ({ ...s, [p]: e.target.value }))} />
              <datalist id={`p-${p}-list`}>{savedIds.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</datalist>
            </div>
          ))}
          {op.kind === 'modify' && params.length === 0 && (
            <div className="fpc-field">
              <label htmlFor="modify-id">Record to change<span className="fpc-star">*</span></label>
              <select id="modify-id" className="input" value={ids.id ?? ''} onChange={(e) => { setIds({ id: e.target.value }); setValues((v) => ({ ...(v ?? {}), id: e.target.value })) }}>
                <option value="">Select a saved {resource.label.toLowerCase()}</option>
                {savedIds.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          )}
          {op.kind === 'modify' && (
            <div className="fpc-field fpc-field-btn">
              <button type="button" className="btn" onClick={loadSaved} disabled={!ids.id}>Load current values</button>
            </div>
          )}
        </div>
      )}
      {hasBody && <FieldForm fields={shown} values={vals} refs={refs} errors={{ ...fieldErrors, ...limitErrors }}
        placeholders={limitUi.placeholders} hints={limitUi.hints} sliders={slider ? { amount: { ...slider, editable: amountEditable } } : {}}
        onSlide={(_k, v) => setAmountTyping(slider !== null && v >= slider.max)} expandAll={(resource.key === 'investor-profiles' && op.kind === 'create') || nominee || resource.key === 'investment-accounts' || op.kind === 'modify'}
        onChange={(k, v) => {
          // New investment account: a different investor means different contacts and nominees.
          const extra = resource.key === 'investment-accounts' && op.kind === 'create' && k === 'primary_investor' && typeof v === 'string' ? onInvestorPicked(v.trim(), refs) : {}
          setValues((s) => ({ ...(s ?? {}), [k]: v, ...extra })); setFieldErrors((e) => { if (!e[k]) return e; const n = { ...e }; delete n[k]; return n })
        }} />}
      {op.kind === 'modify' && original && <p className="dim small">Only the fields you change are sent. Fields FinPrim locks once set are left out of this form.</p>}
      {kycApplies && kycAccount && <KycNote kyc={kyc} recheck={recheck} />}
      {info && <div className="note">{info}</div>}
      {error && <div className="note error">{error}</div>}
      <div className="fpc-actions">
        {hasBody && <button type="button" className="fpc-textbtn" onClick={() => { setValues(prefill(resource, op, user, clientIp, refs)); setSliderFilled(''); setAmountTyping(false) }}>Reset</button>}
        <button className="btn primary" type="submit" disabled={busy || blocked}
          title={kycBlocks ? "The investor's KYC must be verified first" : blocked ? 'Fix the fields marked in red first' : undefined}>{busy ? 'Running…' : op.label}</button>
      </div>
      <ResultPanel result={result} />
    </form>
  )
}

/** The KYC readiness of the investment account's investor (GET /api/admin/fp/kyc-check, src/lib/fp/kyc.ts). */
function useAccountKyc(account: string | null) {
  const [state, setState] = useState<{ key: string; data?: AccountKyc; error?: string } | null>(null)
  const [round, setRound] = useState(0)
  const key = `${account}|${round}`
  useEffect(() => {
    if (!account) return
    let alive = true
    api<AccountKyc>(`/api/admin/fp/kyc-check?account=${encodeURIComponent(account)}${round ? '&fresh=1' : ''}`)
      .then((data) => { if (alive) setState({ key, data }) }, (e) => { if (alive) setState({ key, error: errorText(e) }) })
    return () => { alive = false }
  }, [account, round, key])
  return { kyc: state?.key === key ? state : null, recheck: () => setRound((r) => r + 1) }
}

function KycNote({ kyc, recheck }: { kyc: { data?: AccountKyc; error?: string } | null; recheck: () => void }) {
  const again = <button type="button" className="fpc-textbtn" onClick={recheck}>Check again</button>
  if (!kyc) return <div className="note">Checking the investor&apos;s KYC (POA pre-verification)…</div>
  if (kyc.error) return <div className="note error">Couldn&apos;t check the investor&apos;s KYC: {kyc.error} {again}</div>
  const k = kyc.data!
  const who = `${k.name ?? k.profile}${k.pan ? ` (${k.pan})` : ''}`
  if (k.verified) return <div className="note">KYC verified for {who}. {again}</div>
  return (
    <div className="note error">
      <strong>KYC not verified for {who}{k.code ? ` · ${k.code}` : ''}.</strong> {k.message}{' '}
      Create is off: FinPrim would accept the order and the AMC would then fail it (pan_kyc_incomplete).{' '}
      {k.user_id
        ? 'The investor completes KYC in the app (KYC details), then check again.'
        : 'This investor has no app account: they sign up in the app and complete KYC there, then check again.'}{' '}
      <span className="dim">Sandbox: only PANs like XXXPX3751X are KYC compliant.</span> {again}
    </div>
  )
}

/** Looks up each ISIN typed into the form (FinPrim Fund Scheme V2, via our API). null = not on the gateway. */
function useSchemePlans(values: unknown[]) {
  const [plans, setPlans] = useState<Record<string, SchemePlan | null>>({})
  const isins = [...new Set(values.filter(isIsin).map((v) => v.trim().toUpperCase()))].sort().join(',')
  useEffect(() => {
    let alive = true
    for (const isin of isins.split(',').filter(Boolean)) {
      if (isin in plans) continue
      api<{ scheme: SchemePlan | null }>(`/api/admin/fp/scheme/${isin}`)
        .then((d) => { if (alive) setPlans((p) => ({ ...p, [isin]: d.scheme })) }, () => {})
    }
    return () => { alive = false }
  }, [isins]) // eslint-disable-line react-hooks/exhaustive-deps -- plans is a cache; re-run only when the ISINs change
  return plans
}

/** Plain-language versions of FinPrim error messages that don't point at a field. */
const FP_MESSAGES: Record<string, string> = {
  mf_order_not_in_pending_or_submitted_state: 'This order is no longer pending or submitted (it has failed, been cancelled or already finished), so FinPrim won’t take a payment for it. Fetch the order to see its state, and place a new order if it failed.',
}

/** "Payment id", "Nominee id", "Order id"… for the id box of an op. */
function idLabel(resource: FpResource, op: FpOp) {
  if (resource.key === 'simulate') return `${op.label.split(' ')[0]} id`
  const nav = areaOf(resource.key)?.sections.flatMap((x) => x.items).find((i) => i.resource === resource.key)?.label ?? resource.label
  const one = nav.replace(/ies$/, 'y').replace(/s$/, '')
  return `${one.charAt(0).toUpperCase()}${one.slice(1).toLowerCase()} id`
}

/** Method + path on the left, the docs link on the right. */
export function OpHead({ op }: { op: FpOp }) {
  return (
    <div className="fpc-op-head">
      <span className={`fpc-method ${op.method.toLowerCase()}`}>{op.method}</span>
      <code>{op.path || 'local action'}</code>
      <span className="spacer" />
      {op.path && <a className="fpc-link" href={docLink(op)} target="_blank" rel="noreferrer">Docs ↗</a>}
    </div>
  )
}

/** Fetch: FinPrim's live object next to the copy saved in our DB. */
function FetchPanel({ resource, op, id, setId, savedIds, onDone }: {
  resource: FpResource; op: FpOp; id: string; setId: (v: string) => void; savedIds: { value: string; label: string }[]; onDone: () => void
}) {
  const { user } = useConsole()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<CallResult | null>(null)
  const [error, setError] = useState('')

  async function go(e?: React.FormEvent) {
    e?.preventDefault()
    if (!id) return
    setBusy(true); setError('')
    try {
      const r = await run(resource, op, { params: { id } }, user?.id)
      setResult(r)
      onDone()
    } catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }

  return (
    <form className="fpc-op" onSubmit={go}>
      <OpHead op={op} />
      {op.note && <p className="dim small">{op.note}</p>}
      <div className="fpc-inline">
        <input className="input" placeholder={resource.key === 'fund-schemes' ? 'ISIN, e.g. INF209K01LV0' : resource.ops.some((o) => o.kind === 'create') ? 'id — pick a saved one or type' : 'Value to look up'}
          value={id} list="fetch-ids" onChange={(e) => setId(e.target.value)} />
        <datalist id="fetch-ids">{savedIds.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</datalist>
        <button className="btn primary" type="submit" disabled={busy || !id}>{busy ? 'Fetching…' : op.label}</button>
      </div>
      {error && <div className="note error">{error}</div>}
      {result && (
        <>
          <div className="fpc-meta">
            <span className={`fpc-pill ${result.status < 300 ? 'ok' : 'bad'}`}>{result.status}</span>
            <span className="dim small">{result.ms} ms</span>
            <span className="spacer" />
            {result.saved.length > 0 && <span className="fpc-pill ok">Saved to {result.collection}</span>}
          </div>
          <JsonPanel title={resource.label} value={result.response} />
        </>
      )}
    </form>
  )
}

/** List: FinPrim's list (with its query filters) or the rows saved in our DB. */
function ListPanel({ resource, op, onPick, version }: { resource: FpResource; op: FpOp | undefined; onPick: (row: Row) => void; version: number }) {
  const { user } = useConsole()
  // Resources we save (profiles, orders, payments…) list what's in our DB; lookups we don't save (states, folios…) list from FinPrim.
  const source: 'finprim' | 'db' = resource.collection ? 'db' : 'finprim'
  const [onlyUser, setOnlyUser] = useState(false)
  const [query, setQuery] = useState<Values>({})
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<CallResult | null>(null)
  const qFields = useMemo(() => (op ? fieldsFor(resource, op) : []), [resource, op])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      if (source === 'db') {
        const d = await api<{ rows: Row[] }>(`/api/admin/fp/${resource.key}/saved${onlyUser && user ? `?user_id=${user.id}` : ''}`)
        setRows(d.rows); setResult(null)
      } else if (op) {
        const q = Object.fromEntries(Object.entries(query).filter(([, v]) => typeof v === 'string' && v)) as Record<string, string>
        const r = await run(resource, op, { query: q }, user?.id)
        setResult(r); setRows(firstArray(r.response))
      }
    } catch (err) { setError(errorText(err)) } finally { setLoading(false) }
  }, [source, onlyUser, user, resource, op, query])

  // Saved rows load straight away (and after every create / modify); FinPrim lists on "Run".
  const [loadedFor, setLoadedFor] = useState('')
  const sig = `${source}|${onlyUser}|${user?.id}|${version}`
  if (source === 'db' && loadedFor !== sig) { setLoadedFor(sig); load() }

  return (
    <div className="stack">
      {source === 'db' && user && (
        <div className="fpc-inline">
          <span className="spacer" />
          <label className="fpc-check"><input type="checkbox" checked={onlyUser} onChange={(e) => setOnlyUser(e.target.checked)} /> Only {user.name ?? user.phone}</label>
        </div>
      )}
      {source === 'finprim' && op && (
        <form className="fpc-op" onSubmit={(e) => { e.preventDefault(); load() }}>
          <OpHead op={op} />
          {op.note && <p className="dim small">{op.note}</p>}
          {op.input === 'query' && qFields.length > 0 && <FieldForm fields={qFields} values={query} refs={{}} onChange={(k, v) => setQuery((s) => ({ ...s, [k]: v }))} />}
          <div className="fpc-actions"><button className="btn primary" type="submit" disabled={loading}>{loading ? 'Loading…' : 'Run'}</button></div>
        </form>
      )}
      {error && <div className="note error">{error}</div>}
      {result && result.status >= 300 && <ResultPanel result={result} />}
      <DataTable title={resource.label} rows={rows} columns={resource.columns} statusField={resource.statusField} panField={resource.panField}
        loading={loading} onRefresh={load} onRowClick={resource.ops.some((o) => o.kind === 'fetch') ? onPick : undefined} />
    </div>
  )
}

/** Extra operations (cancel, retry, simulate…): pick one, then its form. */
function ActionPicker({ resource, ops, userKey, onDone, saved, fetchId }: {
  resource: FpResource; ops: FpOp[]; userKey?: string; onDone: () => void; saved: { value: string; label: string }[]; fetchId: string
}) {
  const [key, setKey] = useState(ops[0]?.key)
  const op = ops.find((o) => o.key === key) ?? ops[0]
  return (
    <div className="stack">
      {ops.length > 1 && (
        <div className="fpc-seg wrap">
          {ops.map((o) => <button key={o.key} type="button" className={o.key === op.key ? 'on' : ''} onClick={() => setKey(o.key)}>{o.label}</button>)}
        </div>
      )}
      <OpRunner key={`${op.key}-${userKey}`} resource={resource} op={op} onDone={onDone} savedIds={saved} initialId={fetchId || undefined} />
    </div>
  )
}

export default function ResourceConsole({ resourceKey }: { resourceKey: string }) {
  const resource = resourceByKey(resourceKey)
  const { user } = useConsole()
  const byKind = (k: Tab) => resource?.ops.filter((o) => o.kind === k) ?? []
  const available = TABS.filter(([k]) => byKind(k).length)
  const [tab, setTab] = useState<Tab>(available.find(([k]) => k === 'list')?.[0] ?? available[0]?.[0] ?? 'create')
  const [fetchId, setFetchId] = useState('')
  const [version, setVersion] = useState(0)
  const [saved, setSaved] = useState<{ value: string; label: string }[]>([])
  const [savedFor, setSavedFor] = useState('')

  const sig = `${resourceKey}|${version}`
  if (resource?.collection && savedFor !== sig) {
    setSavedFor(sig)
    api<{ rows: Row[] }>(`/api/admin/fp/${resourceKey}/saved`).then((d) =>
      setSaved(d.rows.map((r) => ({ value: String(r.id ?? r.old_id), label: labelOf(r) }))), () => {})
  }

  if (!resource) return <div className="fpc-body"><div className="note error">Unknown resource</div></div>
  const done = () => setVersion((v) => v + 1)

  return (
    <div className="fpc-body">
      <div className="fpc-title">
        <span className="fpc-crumb">{areaOf(resource.key)?.label ?? resource.group}</span>
        <h1>{resource.label}</h1>
        {resource.note && <p className="dim">{resource.note}</p>}
        {!user && ['investors', 'orders', 'systematic', 'payments'].includes(areaOf(resource.key)?.key ?? '') && (
          <p className="fpc-hintline">Choose a user in <strong>Acting for</strong> to link records and prefill forms.</p>
        )}
      </div>
      <div className="fpc-tabs" role="tablist">
        {available.map(([k, label]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {k === 'fetch' && byKind('fetch')[0]?.label !== 'Fetch' ? byKind('fetch')[0]?.label : label}
          </button>
        ))}
      </div>
      <div className="fpc-panel">
        {tab === 'create' && byKind('create').map((op) => <OpRunner key={`${op.key}-${user?.id}`} resource={resource} op={op} onDone={done} savedIds={saved} />)}
        {tab === 'modify' && byKind('modify').map((op) => <OpRunner key={`${op.key}-${user?.id}`} resource={resource} op={op} onDone={done} savedIds={saved} />)}
        {tab === 'fetch' && byKind('fetch').map((op) => <FetchPanel key={op.key} resource={resource} op={op} id={fetchId} setId={setFetchId} savedIds={saved} onDone={done} />)}
        {tab === 'list' && <ListPanel resource={resource} op={byKind('list')[0]} version={version}
          onPick={(r) => { setFetchId(String(r.id ?? r.old_id ?? r._saved ?? '')); setTab('fetch') }} />}
        {tab === 'action' && <ActionPicker resource={resource} ops={byKind('action')} userKey={user?.id} onDone={done} saved={saved} fetchId={fetchId} />}
      </div>
    </div>
  )
}
