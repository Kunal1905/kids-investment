'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, errorText, onboardingPath, useMe } from '@/lib/client'
import { Button, Loading, Note, Screen } from '@/components/ui'

type Bank = {
  id: string; bank_name: string | null; account_number: string; ifsc_code: string; account_type: string
  verification_status: 'pending' | 'verified' | 'failed'; what_to_do: string | null
  preferred_payment_mode: 'NETBANKING' | 'UPI' | null; netbanking_supported: boolean | null; is_default: boolean
}

const STAGE_LABEL: Record<string, string> = {
  PHONE_VERIFIED: 'Mobile verified', KYC_STARTED: 'KYC in progress', KYC_SUBMITTED: 'KYC submitted',
  KYC_VERIFIED: 'KYC verified', READY: 'Ready to invest',
}

// Profile: user details, onboarding stage, bank accounts (default / payment mode), log out.
export default function Profile() {
  const router = useRouter()
  const { me, reload } = useMe()
  const [banks, setBanks] = useState<Bank[]>([])
  const [error, setError] = useState('')

  const loadBanks = useCallback(() => api<{ bank_accounts: Bank[] }>('/api/bank-accounts').then((d) => setBanks(d.bank_accounts)).catch(() => {}), [])
  useEffect(() => { if (me) loadBanks() }, [me, loadBanks])

  async function update(id: string, json: Record<string, unknown>) {
    setError('')
    try {
      await api(`/api/bank-accounts/${id}`, { method: 'PATCH', json })
      await Promise.all([loadBanks(), reload()])
    } catch (e) { setError(errorText(e)) }
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' })
    router.replace('/')
  }

  if (!me) return <Loading />
  return (
    <Screen title="Profile" nav wide>
      <div className="split">
      <div className="stack">
      <dl className="card kv">
        <dt>Mobile</dt><dd>+91 {me.phone}</dd>
        <dt>Name</dt><dd>{me.name ?? '—'}</dd>
        <dt>PAN</dt><dd>{me.pan ?? '—'}</dd>
        <dt>Date of birth</dt><dd>{me.date_of_birth ?? '—'}</dd>
        <dt>Email</dt><dd>{me.email ?? '—'}</dd>
        <dt>Stage</dt><dd><span className={`badge${me.can_invest ? ' positive' : ' warning'}`}>{STAGE_LABEL[me.onboarding_stage]}</span></dd>
        <dt>KYC status</dt><dd>{me.kyc_status}{me.kyc_readiness_code ? ` (${me.kyc_readiness_code})` : ''}</dd>
      </dl>
      {!me.can_invest && <Link className="btn primary" href={onboardingPath(me)}>Continue onboarding</Link>}
      <Button onClick={logout}>Log out</Button>
      </div>
      <div className="stack">

      <div className="row"><h2>Bank accounts</h2>{me.kyc_status === 'VERIFIED' && <Link className="btn small right" style={{ marginLeft: 'auto' }} href="/bank">Add</Link>}</div>
      {error && <Note kind="error">{error}</Note>}
      {banks.length === 0 && <p className="dim small">No bank account yet.</p>}
      {banks.map((b) => (
        <div key={b.id} className="card stack">
          <div className="row">
            <strong>{b.bank_name ?? b.ifsc_code}</strong>
            <span className="dim small">{b.account_number} · {b.account_type}</span>
            <span style={{ marginLeft: 'auto' }} className={`badge ${b.verification_status === 'verified' ? 'positive' : b.verification_status === 'failed' ? 'danger' : 'warning'}`}>
              {b.verification_status}
            </span>
          </div>
          {b.what_to_do && <span className="small dim">{b.what_to_do}</span>}
          {b.verification_status === 'verified' && (
            <div className="row">
              {b.is_default ? <span className="badge">Default</span> : <Button className="small" onClick={() => update(b.id, { is_default: true })}>Make default</Button>}
              <span className="dim small">Pay with:</span>
              {(['NETBANKING', 'UPI'] as const).map((m) => (
                <button key={m} className={`chip${b.preferred_payment_mode === m ? ' on' : ''}`} style={{ padding: '6px 10px' }}
                  onClick={() => update(b.id, { preferred_payment_mode: m })}>{m === 'NETBANKING' ? 'Netbanking' : 'UPI'}</button>
              ))}
            </div>
          )}
        </div>
      ))}
      </div>
      </div>
    </Screen>
  )
}
