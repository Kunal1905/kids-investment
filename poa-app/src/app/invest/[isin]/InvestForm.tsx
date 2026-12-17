'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { amountProblem, type AmountLimits } from '@/lib/amount'
import { api, errorText, fieldErrors, inr, onboardingPath, useMe, type FundCard, type Order } from '@/lib/client'
import { Button, ChoiceChips, Loading, Note, Screen } from '@/components/ui'

type Fund = FundCard & { purchasable: boolean; rules: { cutoff_time: string | null } | null }
type Bank = { bank_name: string | null; account_number: string; preferred_payment_mode: 'UPI' | 'NETBANKING' | null; netbanking_supported: boolean | null }
type Setup = { limits: AmountLimits; bank_account: Bank | null; connected: boolean }

// Invest (lumpsum): amount + how to pay → POST /api/orders → order page.
// Limits come from surplo's scheme_master (POA's own limits arrive later in on_select and are re-checked there).
export default function InvestForm({ isin }: { isin: string }) {
  const router = useRouter()
  const { me } = useMe()
  const [fund, setFund] = useState<Fund | null>(null)
  const [setup, setSetup] = useState<Setup | null>(null)
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<'UPI' | 'NETBANKING' | null>(null)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (me && !me.can_invest) router.replace(onboardingPath(me)) }, [me, router])
  useEffect(() => {
    Promise.all([api<{ fund: Fund }>(`/api/funds/${isin}`), api<Setup>(`/api/orders/limits/${isin}`)])
      .then(([f, s]) => { setFund(f.fund); setSetup(s) })
      .catch((e) => setError(errorText(e)))
  }, [isin])

  if (error && !fund) return <Screen back={`/funds/${isin}`} title="Invest"><Note kind="error">{error}</Note></Screen>
  if (!me || !fund || !setup) return <Loading />

  const l = setup.limits
  const value = Number(amount)
  const problem = amount ? amountProblem(value, l) : 'Enter an amount'
  const netbankingOff = setup.bank_account?.netbanking_supported === false
  const payWith = mode ?? (netbankingOff ? 'UPI' : setup.bank_account?.preferred_payment_mode ?? 'UPI')
  const quick = [...new Set([l.min, 5000, 10000, 25000].filter((v): v is number => Boolean(v) && (!l.max || v! <= l.max)))].sort((a, b) => a - b).slice(0, 4)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (problem) return
    setBusy(true)
    setError('')
    try {
      const d = await api<{ order: Order }>('/api/orders', { json: { isin, amount: value, payment_mode: payWith } })
      router.push(`/orders/${d.order.id}`)
    } catch (err) {
      setError(fieldErrors(err).amount?.[0] ?? errorText(err))
      setBusy(false)
    }
  }

  return (
    <Screen back={`/funds/${isin}`} title="Invest">
      <form className="stack" onSubmit={submit} style={{ flex: 1 }}>
        <div className="stack" style={{ gap: 4 }}>
          <span className="dim small">{fund.fund_house}</span>
          <h2>{fund.name}</h2>
          {fund.nav && <span className="dim small">NAV {inr(fund.nav.value, 4)}{fund.nav.date ? ` · ${fund.nav.date}` : ''}</span>}
        </div>

        <div className="field">
          <label htmlFor="amount">One-time amount</label>
          <div className="prefix-input amount-input">
            <span>₹</span>
            <input id="amount" className="input" inputMode="numeric" autoComplete="off" placeholder={l.min ? String(l.min) : '5000'} value={amount}
              aria-invalid={touched && Boolean(problem)}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 9))} onBlur={() => setTouched(true)} />
          </div>
          {touched && problem ? <span className="error">{problem}</span>
            : <span className="dim small">
              {l.min ? `Min ${inr(l.min)}${l.first_purchase ? '' : ' (additional purchase)'}` : ''}{l.max ? ` · Max ${inr(l.max)}` : ''}
            </span>}
          <div className="chips wrap">
            {quick.map((v) => (
              <button type="button" key={v} className={`chip${value === v ? ' on' : ''}`} onClick={() => { setAmount(String(v)); setTouched(true) }}>
                {inr(v)}
              </button>
            ))}
          </div>
        </div>

        <ChoiceChips label="Pay with" value={payWith} onChange={(v) => setMode(v as 'UPI' | 'NETBANKING')}
          options={[{ value: 'UPI', label: 'UPI' }, ...(netbankingOff ? [] : [{ value: 'NETBANKING', label: 'Netbanking' }])]} />
        {setup.bank_account && (
          <p className="dim small">
            Paid from {setup.bank_account.bank_name ?? 'your bank'} {setup.bank_account.account_number}. Payments must come from this account.
            {netbankingOff ? ' This bank doesn’t support netbanking for mutual funds, so pay by UPI.' : ''}
          </p>
        )}

        <Note>
          Units are allotted at the NAV of the day your money reaches the fund house
          {fund.rules?.cutoff_time ? ` (if it arrives before ${fund.rules.cutoff_time.slice(0, 5)} on a working day)` : ''}.
        </Note>
        {!setup.connected && (
          <Note kind="warning">Ordering isn&apos;t connected to the fund platform yet. Your order will be saved as a draft; nothing is sent and no money is taken.</Note>
        )}
        {error && <Note kind="error">{error}</Note>}
        <div className="spacer" />
        <Button primary type="submit" loading={busy} disabled={!fund.purchasable}>
          {problem ? 'Continue' : `Continue with ${inr(value)}`}
        </Button>
      </form>
    </Screen>
  )
}
