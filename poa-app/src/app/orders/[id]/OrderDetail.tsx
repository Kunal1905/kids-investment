'use client'

import Link from 'next/link'
import { Fragment, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, errorText, fmtDateTime, inr, ORDER_LABEL, usePolling, type Order, type OrderNext } from '@/lib/client'
import { Button, Loading, Note, Screen, Spinner } from '@/components/ui'

// Order status. GET /api/orders/[id] gives `next`, which decides what this screen shows; while POA is working
// the screen polls every 3 s (POA's answers arrive at /ondc/on_* and update the order in the background).
const POLL_WHILE: OrderNext[] = ['waiting', 'pay', 'processing']
const TITLES: Record<string, string> = { INVESTMENT: 'Investment', STAMP_DUTY: 'Stamp duty' }
const PAYMENT_LABEL: Record<string, string> = { CHOSEN: 'Not started', 'NOT-PAID': 'Not paid', PAID: 'Paid', FAILED: 'Failed' }

function Tracker({ order }: { order: Order }) {
  const reached = order.next === 'done' ? 3 : ['processing'].includes(order.next) ? 2
    : ['review', 'pay', 'payment_failed'].includes(order.next) || order.status === 'ACCEPTED' ? 1 : 0
  const steps = ['Order placed', 'Paid', 'Units allotted']
  return (
    <ol className="tracker" aria-label="Order progress">
      {steps.map((s, i) => <li key={s} className={i < reached ? 'on' : i === reached ? 'now' : ''}><span />{s}</li>)}
    </ol>
  )
}

export default function OrderDetail({ id }: { id: string }) {
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    api<{ order: Order }>(`/api/orders/${id}`).then((d) => setOrder(d.order), (e) => setError(errorText(e)))
  }, [id])

  usePolling(async () => {
    const d = await api<{ order: Order }>(`/api/orders/${id}`)
    setOrder(d.order)
    return !POLL_WHILE.includes(d.order.next)
  }, 3000, Boolean(order && POLL_WHILE.includes(order.next)))

  async function act(name: string, path: string, method = 'POST', json?: unknown) {
    setBusy(name)
    setError('')
    try {
      const d = await api<{ order: Order }>(path, { method, json })
      setOrder(d.order)
      return d.order
    } catch (e) {
      setError(errorText(e))
      return null
    } finally {
      setBusy('')
    }
  }

  if (!order) return error ? <Screen back="/orders" title="Order" nav><Note kind="error">{error}</Note></Screen> : <Loading />
  const o = order
  const tag = ORDER_LABEL[o.next]
  const folio = o.folio_number ?? o.folio_options[0]?.number ?? null

  return (
    <Screen back="/orders" title="Order" nav>
      <div className="stack" style={{ gap: 4 }}>
        <span className="dim small">{o.fund.amc_name}</span>
        <Link href={`/funds/${o.fund.isin}`}><h2>{o.fund.name}</h2></Link>
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          <strong style={{ fontSize: 22 }}>{inr(o.amount)}</strong>
          <span className={`badge ${tag.tone}`}>{tag.label}</span>
        </div>
      </div>
      <Tracker order={o} />

      {o.next === 'not_connected' && (
        <>
          <Note kind="warning">Saved as a draft. Ordering isn&apos;t connected to the fund platform yet, so nothing has been sent and no money will be taken.</Note>
          {process.env.NODE_ENV !== 'production' && o.not_connected && (
            <Note>Development: set {o.not_connected.join(', ')} in .env.local (see README → Orders on ONDC), then tap Send.</Note>
          )}
          <Button primary onClick={() => act('resume', `/api/orders/${id}/resume`)} loading={busy === 'resume'}>Send order</Button>
        </>
      )}
      {o.next === 'retry' && (
        <>
          <Note kind="error">{o.error?.message ?? 'The order could not be sent.'}</Note>
          <Button primary onClick={() => act('resume', `/api/orders/${id}/resume`)} loading={busy === 'resume'}>Try again</Button>
        </>
      )}
      {o.next === 'waiting' && (
        <div className="center" style={{ flex: 0, padding: '12px 0' }}>
          <Spinner />
          <p className="dim">Waiting for the fund platform…</p>
        </div>
      )}
      {o.next === 'forms' && (
        <>
          <Note>The fund house needs a few more details before this order (for example to open a new folio). Fill the form, then come back.</Note>
          {o.forms.filter((f) => ['PENDING', 'FAILED'].includes(f.status) && f.url).map((f) => (
            <a key={f.id} className="btn primary" href={f.url!}>Fill the form</a>
          ))}
          <Button onClick={() => act('resume', `/api/orders/${id}/resume`)} loading={busy === 'resume'}>I&apos;ve filled the form</Button>
        </>
      )}
      {o.next === 'review' && (
        <>
          <dl className="card kv">
            {(o.quote?.breakup ?? []).map((b) => <Fragment key={b.title}><dt>{TITLES[b.title] ?? b.title}</dt><dd>{inr(b.value, 2)}</dd></Fragment>)}
            <dt>Total</dt><dd><strong>{inr(o.quote?.total ?? o.amount, 2)}</strong></dd>
            <dt>Folio</dt><dd>{folio ?? 'New folio'}</dd>
            <dt>Pay with</dt><dd>{o.payment.mode === 'UPI' ? 'UPI' : 'Netbanking'}{o.payment.bank ? ` · ${o.payment.bank}` : ''}</dd>
          </dl>
          <Button primary loading={busy === 'confirm'}
            onClick={async () => { const n = await act('confirm', `/api/orders/${id}/confirm`); if (n?.next === 'pay') router.push(`/orders/${id}/pay`) }}>
            Confirm &amp; pay {inr(o.quote?.total ?? o.amount, 2)}
          </Button>
        </>
      )}
      {o.next === 'pay' && <Link className="btn primary" href={`/orders/${id}/pay`}>Pay {inr(o.payment.amount ?? o.amount)}</Link>}
      {o.next === 'payment_failed' && (
        <>
          <Note kind="error">Payment failed{o.payment.error ? `: ${o.payment.error.replace(/\.$/, '')}` : ''}. No units were bought.</Note>
          <Button primary loading={busy === 'retry'}
            onClick={async () => { if (await act('retry', `/api/orders/${id}/retry-payment`, 'POST', {})) router.push(`/orders/${id}/pay`) }}>
            Try paying again
          </Button>
        </>
      )}
      {o.next === 'processing' && (
        <Note kind="success">Payment received. The fund house allots units once it processes the order, usually by the next working day.</Note>
      )}
      {o.next === 'done' && (
        <dl className="card kv">
          <dt>Units</dt><dd><strong>{o.units ?? '—'}</strong></dd>
          <dt>NAV</dt><dd>{inr(o.nav, 4)}</dd>
          <dt>Folio</dt><dd>{o.folio_number ?? '—'}</dd>
        </dl>
      )}
      {o.next === 'failed' && <Note kind="error">{o.error?.message ?? 'The fund house could not complete this order. Any money paid is refunded to your bank.'}</Note>}
      {o.next === 'cancelled' && <Note>This order was cancelled.</Note>}

      {error && <Note kind="error">{error}</Note>}
      {['not_connected', 'retry', 'forms'].includes(o.next) && (
        <Button onClick={() => act('cancel', `/api/orders/${id}`, 'DELETE')} loading={busy === 'cancel'}>Cancel order</Button>
      )}
      {o.poa_order_id && !['done', 'cancelled'].includes(o.next) && (
        <Button onClick={() => act('refresh', `/api/orders/${id}/refresh`)} loading={busy === 'refresh'}>Refresh status</Button>
      )}

      <dl className="card kv small">
        <dt>Placed</dt><dd>{fmtDateTime(o.created_at)}</dd>
        <dt>Type</dt><dd>One-time (lumpsum)</dd>
        <dt>Payment</dt><dd>{o.payment.mode === 'UPI' ? 'UPI' : 'Netbanking'} · {PAYMENT_LABEL[o.payment.status] ?? o.payment.status}</dd>
        {o.poa_order_id && <><dt>Order ID</dt><dd>{o.poa_order_id}</dd></>}
        {o.payment.utr && <><dt>UTR</dt><dd>{o.payment.utr}</dd></>}
      </dl>

      <details className="card small">
        <summary>History ({o.history.length})</summary>
        <ol className="timeline">
          {o.history.map((h, i) => (
            <li key={i}>
              <span className="dim">{fmtDateTime(h.at)}</span>
              <span>{h.object} {h.from ? `${h.from} → ` : ''}{h.to}{h.action ? ` (${h.action})` : ''}</span>
              {h.note && <span className="dim">{h.note}</span>}
            </li>
          ))}
        </ol>
      </details>
    </Screen>
  )
}
