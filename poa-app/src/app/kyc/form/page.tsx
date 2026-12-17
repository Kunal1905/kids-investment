'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, errorText, fieldErrors, useBrowserValue, usePolling, type ApiFailure } from '@/lib/client'
import { Button, Check, ChoiceChips, Loading, Note, Screen, Spinner, Steps, TextField, type Option } from '@/components/ui'

// The POA KYC form, step by step. Which steps show is driven by `fields_needed` from POA.
//   create  POST  /api/kyc/form            → POA POST  /poa/kyc_forms
//   fill    PATCH /api/kyc/form            → POA PATCH /poa/kyc_forms
//   status  GET   /api/kyc/form            → POA GET   /poa/kyc_forms/:id
//   sign    POST  /api/kyc/form/signature  → POA POST  /poa/kyc_forms/:id/signature
// DigiLocker and e-sign open POA's pages; POA sends the browser back to /api/kyc/callback/* → here.

type KycForm = {
  kyc_form_id: string; type: 'fresh' | 'modify'; status: string; reason: string | null; fields_needed: string[]
  digilocker: { url: string | null; status: string | null }; esign: { url: string | null; status: string | null }
  signature_provided: boolean
}
type Ref = { api_value: string; description: string }

const DETAILS = ['email_address', 'gender', 'marital_status', 'father_name', 'spouse_name', 'residential_status']
const OCCUPATION = ['occupation_type', 'income_slab', 'pep_details']
const OTHER = ['place_of_birth', 'country_of_birth', 'citizenship_countries', 'nationality_country', 'tax_residency_other_than_india', 'geolocation']
const needsAny = (form: KycForm, keys: string[]) => keys.some((k) => form.fields_needed.includes(k))

function currentStep(f: KycForm) {
  if (f.status === 'under_review') return 'review'
  if (f.status === 'submitted') return 'submitted'
  if (f.status === 'failed' || f.status === 'expired') return 'failed'
  if (needsAny(f, DETAILS)) return 'details'
  if (needsAny(f, OCCUPATION)) return 'occupation'
  if (needsAny(f, OTHER)) return 'other'
  if (f.fields_needed.includes('signature')) return 'signature'
  if (needsAny(f, ['address', 'identity_proof'])) return 'digilocker'
  if (f.esign.url && f.esign.status !== 'successful') return 'esign'
  return 'processing'
}
const STEP_ORDER = ['details', 'occupation', 'other', 'signature', 'digilocker', 'esign', 'processing']

/** The user's current KYC form; creates it on first visit. One create at a time (dev mode runs effects twice). */
let creating: Promise<KycForm> | null = null
async function fetchForm(): Promise<KycForm> {
  if (creating) return creating
  try {
    return await api<KycForm>('/api/kyc/form')
  } catch (e) {
    if ((e as ApiFailure).code !== 'no_kyc_form') throw e
    creating ??= api<KycForm>('/api/kyc/form', { method: 'POST' }).finally(() => { setTimeout(() => { creating = null }, 2000) })
    return creating
  }
}

export default function KycFormPage() {
  const router = useRouter()
  const [form, setForm] = useState<KycForm | null>(null)
  const [stepOverride, setStepOverride] = useState<string | null>(null)
  const [refs, setRefs] = useState<Record<string, Option[]>>({})
  const [values, setValues] = useState<Record<string, string>>({ residential_status: 'resident' })
  const [declared, setDeclared] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const returned = useBrowserValue(() => new URLSearchParams(window.location.search).get('returned')) ?? ''

  const load = useCallback(() => fetchForm().then(setForm, (e) => setError(errorText(e))), [])

  useEffect(() => {
    fetchForm().then(setForm, (e) => setError(errorText(e)))
    const tables = ['ref_gender', 'ref_marital_status', 'ref_occupation', 'ref_income_slab', 'ref_pep_status']
    Promise.all(tables.map((t) => api<{ rows: Ref[] }>(`/api/reference/${t}`)))
      .then((all) => setRefs(Object.fromEntries(all.map((r, i) => [tables[i], r.rows.map((x) => ({ value: x.api_value, label: x.description }))]))))
      .catch((e) => setError(errorText(e)))
  }, [])

  const step = form ? currentStep(form) : null
  const activeStep = stepOverride ?? step
  const activeStepIndex = STEP_ORDER.indexOf(activeStep!)
  // While POA reviews eligibility, or after DigiLocker / e-sign, keep refreshing.
  usePolling(async () => { await load(); return false }, 4000, step === 'review' || step === 'processing')
  useEffect(() => { if (step === 'submitted') router.replace('/kyc/pending') }, [step, router])

  const set = (k: string) => (v: string) => setValues((s) => ({ ...s, [k]: v }))

  async function save(fields: Record<string, unknown>) {
    setBusy(true)
    setError('')
    setErrors({})
    try {
      setForm(await api<KycForm>('/api/kyc/form', { method: 'PATCH', json: { ...fields, declarations_accepted: true } }))
      setStepOverride(null)
    } catch (e) {
      const f = fieldErrors(e)
      if (Object.keys(f).length) setErrors(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v[0]])))
      else setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }

  async function saveOther() {
    const city = (values.place_of_birth ?? '').trim().replace(/\s+/g, ' ')
    if (!city || city.length > 60) {
      setErrors((current) => ({ ...current, place_of_birth: 'Enter a city name up to 60 characters' }))
      return
    }
    setErrors((current) => ({ ...current, place_of_birth: '' }))
    const location = await new Promise<{ latitude: number; longitude: number } | null>((resolve) => {
      if (!navigator.geolocation) return resolve(null)
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
        () => resolve(null), { timeout: 8000 },
      )
    })
    if (!location && process.env.NODE_ENV === 'production') { setError('Allow location access to continue (required for KYC)'); return }
    const coordinates = location ?? { latitude: 19.076, longitude: 72.8777 }
    await save({
      place_of_birth: city, country_of_birth: 'IN', citizenship_countries: ['IN'], nationality_country: 'IN',
      tax_residency_other_than_india: false,
      geo_location: {
        latitude: Number(coordinates.latitude.toFixed(6)),
        longitude: Number(coordinates.longitude.toFixed(6)),
      }, // POA accepts up to six decimal places for coordinates.
    })
  }

  function previousStep() {
    if (activeStepIndex > 0) setStepOverride(STEP_ORDER[activeStepIndex - 1])
  }

  async function uploadSignature(file: File) {
    setBusy(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      setForm(await api<KycForm>('/api/kyc/form/signature', { form: fd }))
    } catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }

  async function retryDigilocker() {
    setBusy(true)
    try { setForm(await api<KycForm>('/api/kyc/form/retry-proof', { method: 'POST' })) } catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }

  if (!form) return error ? <Screen back="/funds"><Note kind="error">{error}</Note></Screen> : <Loading />
  const stepIndex = activeStepIndex + 1

  return (
    <Screen back="/funds" title={`KYC (${form.type === 'fresh' ? 'new' : 'update'})`}>
      {stepIndex > 0 && <Steps total={STEP_ORDER.length} current={stepIndex} />}
      {returned && <Note kind="info">Back from {returned === 'proof' ? 'DigiLocker' : 'e-sign'}. Status refreshed.</Note>}
      {error && <Note kind="error">{error}</Note>}

      {step === 'review' && <div className="center"><Spinner /><h2>Checking eligibility…</h2><p className="dim">Cybrilla is reviewing which KYC form you need.</p></div>}

      {activeStep === 'details' && (
        <>
          <h2>Basic details</h2>
          {form.fields_needed.includes('email_address') && (
            <TextField label="Email" type="email" autoComplete="email" value={values.email_address ?? ''}
              onChange={(e) => set('email_address')(e.target.value)} error={errors.email_address} />
          )}
          <ChoiceChips label="Gender" options={refs.ref_gender ?? []} value={values.gender} onChange={set('gender')} columns={3} />
          <ChoiceChips label="Marital status" options={refs.ref_marital_status ?? []} value={values.marital_status} onChange={set('marital_status')} columns={3} />
          <TextField label="Father's name" value={values.father_name ?? ''} onChange={(e) => set('father_name')(e.target.value)} error={errors.father_name} />
          {values.marital_status === 'married' && (
            <TextField label="Spouse's name" value={values.spouse_name ?? ''} onChange={(e) => set('spouse_name')(e.target.value)} error={errors.spouse_name} />
          )}
          <Check checked={declared} onChange={setDeclared}>
            I declare that I am an Indian resident, that the details in this KYC form are true and belong to me, and that I am
            not debarred from dealing in securities by SEBI or any other authority.
          </Check>
          <div className="spacer" />
          <Button primary loading={busy}
            disabled={!declared || !values.gender || !values.marital_status
              || (values.marital_status === 'married' ? !values.spouse_name : !values.father_name)
              || (form.fields_needed.includes('email_address') && !/^\S+@\S+\.\S+$/.test(values.email_address ?? ''))}
            onClick={() => save({
              ...(form.fields_needed.includes('email_address') ? { email_address: values.email_address } : {}),
              residential_status: 'resident', gender: values.gender, marital_status: values.marital_status,
              ...(values.marital_status === 'married' ? { spouse_name: values.spouse_name } : { father_name: values.father_name }),
            })}>Continue</Button>
        </>
      )}

      {activeStep === 'occupation' && (
        <>
          <h2>Occupation and income</h2>
          <ChoiceChips label="Occupation" options={refs.ref_occupation ?? []} value={values.occupation_type} onChange={set('occupation_type')} />
          <ChoiceChips label="Annual income" options={refs.ref_income_slab ?? []} value={values.income_slab} onChange={set('income_slab')} />
          <ChoiceChips label="Political exposure" options={refs.ref_pep_status ?? []} value={values.pep_details} onChange={set('pep_details')} columns={1} />
          <div className="spacer" />
          <div className="kyc-step-actions">
            <Button type="button" onClick={previousStep} disabled={busy}>Previous</Button>
            <Button primary loading={busy} disabled={!values.occupation_type || !values.income_slab || !values.pep_details}
              onClick={() => save({ occupation_type: values.occupation_type, income_slab: values.income_slab, pep_details: values.pep_details })}>Continue</Button>
          </div>
        </>
      )}

      {activeStep === 'other' && (
        <>
          <h2>A few more details</h2>
          <TextField label="Place of birth (city)" autoComplete="address-level2"
            value={values.place_of_birth ?? ''} onChange={(e) => set('place_of_birth')(e.target.value)}
            error={errors.place_of_birth} />
          <Note>Citizenship, nationality and country of birth are set to India, and no tax residency outside India (POA KYC is for Indian residents only). We&apos;ll ask for your location — KYC rules require it.</Note>
          <div className="spacer" />
          <div className="kyc-step-actions">
            <Button type="button" onClick={previousStep} disabled={busy}>Previous</Button>
            <Button primary loading={busy} disabled={!values.place_of_birth} onClick={saveOther}>Continue</Button>
          </div>
        </>
      )}

      {activeStep === 'signature' && (
        <>
          <h2>Upload your signature</h2>
          <p className="dim">A clear photo of your signature on white paper. PNG, JPG or PDF, up to 5 MB.</p>
          <input className="input" type="file" accept="image/png,image/jpeg,application/pdf" disabled={busy}
            onChange={(e) => e.target.files?.[0] && uploadSignature(e.target.files[0])} />
          {busy && <Spinner />}
          {activeStepIndex > 0 && <Button type="button" onClick={previousStep} disabled={busy}>Previous</Button>}
        </>
      )}

      {activeStep === 'digilocker' && (
        <>
          <h2>Fetch your Aadhaar from DigiLocker</h2>
          <p className="dim">Your address and identity proof come from DigiLocker. You&apos;ll log in with the OTP sent to your Aadhaar-linked mobile.</p>
          {form.digilocker.status === 'failed' && <Note kind="warning">DigiLocker fetch failed. Try again.</Note>}
          <div className="spacer" />
          {form.digilocker.status === 'failed'
            ? <Button primary loading={busy} onClick={retryDigilocker}>Get a new DigiLocker link</Button>
            : form.digilocker.url
              ? <a className="btn primary" href={form.digilocker.url}>Continue to DigiLocker</a>
              : <Note>Waiting for the DigiLocker link…</Note>}
          <Button onClick={previousStep} disabled={busy}>Previous</Button>
          <Button onClick={load}>I&apos;ve finished — refresh status</Button>
        </>
      )}

      {activeStep === 'esign' && (
        <>
          <h2>E-sign your KYC form</h2>
          <p className="dim">Sign with Aadhaar OTP. After signing, the form is submitted to the KYC registration agency.</p>
          <div className="spacer" />
          <a className="btn primary" href={form.esign.url!}>Continue to e-sign</a>
          <Button onClick={previousStep} disabled={busy}>Previous</Button>
          <Button onClick={load}>I&apos;ve signed — refresh status</Button>
        </>
      )}

      {step === 'processing' && <div className="center"><Spinner /><h2>Submitting your KYC…</h2><p className="dim">Status: {form.status}</p></div>}

      {step === 'failed' && (
        <div className="center">
          <h2>KYC form {form.status}</h2>
          {form.reason && <Note kind="error">{form.reason}</Note>}
          <Button primary onClick={() => router.push('/kyc')}>Start again</Button>
        </div>
      )}

      {process.env.NODE_ENV !== 'production' && (
        <p className="dim small">Status: {form.status} · still needed: {form.fields_needed.join(', ') || 'nothing'}</p>
      )}
    </Screen>
  )
}
