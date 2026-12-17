'use client'

import Link from 'next/link'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api, errorText, inr, useBrowserValue, usePolling, type Order } from '@/lib/client'
import { Loading, Note, Screen, Spinner } from '@/components/ui'

type UpiApp = { description: string; lumpsum_uri_prefix: string }

// Payment. The link comes from POA's on_confirm (payments[].url):
//   UPI → a upi://pay?… link: app buttons on phones (ref_upi_app swaps the prefix, e.g. phonepe://pay?…), a QR on desktop.
//   Netbanking → the bank's payment page.
// The screen polls the order until POA reports PAID or FAILED (on_status).
export default function PayScreen({ id }: { id: string }) {
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [apps, setApps] = useState<UpiApp[]>([])
  const [qr, setQr] = useState('')
  const [error, setError] = useState('')
  const isPhone = useBrowserValue(() => (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'yes' : 'no')) === 'yes'

  useEffect(() => {
    api<{ order: Order }>(`/api/orders/${id}`).then((d) => setOrder(d.order), (e) => setError(errorText(e)))
    api<{ rows: UpiApp[] }>('/api/reference/ref_upi_app')
      .then((d) => setApps(d.rows), () => {})
  }, [id])

  const url = order?.payment.url ?? null
  const upi = order?.payment.mode === 'UPI' && url?.startsWith('upi://')
  useEffect(() => {
    if (upi && url) QRCode.toDataURL(url, { margin: 1, width: 240 }).then(setQr, () => setQr(''))
  }, [upi, url])

  usePolling(async () => {
    const d = await api<{ order: Order }>(`/api/orders/${id}`)
    setOrder(d.order)
    if (d.order.next !== 'pay') { router.replace(`/orders/${id}`); return true } // paid, failed or anything else: the order page explains
    return false
  }, 3000, order?.next === 'pay')

  if (!order) return error ? <Screen back={`/orders/${id}`} title="Pay"><Note kind="error">{error}</Note></Screen> : <Loading />
  const amount = order.payment.amount ?? order.amount

  if (order.next !== 'pay' || !url) {
    return (
      <Screen back={`/orders/${id}`} title="Pay">
        <Note>{order.next === 'payment_failed' ? 'This payment failed.' : 'There is no payment due for this order right now.'}</Note>
        <Link className="btn primary" href={`/orders/${id}`}>Back to the order</Link>
      </Screen>
    )
  }

  return (
    <Screen back={`/orders/${id}`} title="Pay">
      <div className="stack" style={{ gap: 4, textAlign: 'center' }}>
        <span className="dim small">{order.fund.name}</span>
        <strong style={{ fontSize: 32 }}>{inr(amount, 2)}</strong>
        {order.payment.bank && <span className="dim small">from {order.payment.bank}</span>}
      </div>

      {upi ? (
        <>
          {!isPhone && qr && (
            <div className="qr-box">
              {/* eslint-disable-next-line @next/next/no-img-element -- data: URL generated in the browser */}
              <img src={qr} width={240} height={240} alt="UPI QR code for this payment" />
              <span className="dim small">Scan with any UPI app on your phone</span>
            </div>
          )}
          {isPhone && (
            <div className="stack">
              {apps.map((a) => (
                <a key={a.description} className="btn" href={url.replace(/^upi:\/\/pay\?/, a.lumpsum_uri_prefix)}>
                  Pay with {a.description}
                </a>
              ))}
            </div>
          )}
          <Note>Pay only from {order.payment.bank ?? 'your registered bank account'}. Payments from another account are refunded.</Note>
        </>
      ) : (
        <>
          <a className="btn primary" href={url}>Continue to netbanking</a>
          <Note>You&apos;ll pay on your bank&apos;s website, then come back here.</Note>
        </>
      )}

      <div className="row" style={{ gap: 10, justifyContent: 'center', alignItems: 'center' }}>
        <Spinner /><span className="dim small">Waiting for payment confirmation…</span>
      </div>
      <Link className="btn" href={`/orders/${id}`}>Back to the order</Link>
    </Screen>
  )
}
