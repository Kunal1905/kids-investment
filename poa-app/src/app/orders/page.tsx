'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api, errorText, fmtDateTime, inr, ORDER_LABEL, useMe, type OrderNext } from '@/lib/client'
import { Loading, Note, Screen } from '@/components/ui'

type Row = {
  id: string; kind: string; status: string; next: OrderNext; created_at: string
  fund: { isin: string | null; name: string | null; amc_name: string | null }
  amount: number | null; units: number | null; payment_mode: string | null
}

// All the user's orders, newest first (GET /api/orders).
export default function Orders() {
  const { me } = useMe()
  const [orders, setOrders] = useState<Row[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<{ orders: Row[] }>('/api/orders').then((d) => setOrders(d.orders), (e) => setError(errorText(e)))
  }, [])

  if (!me || (!orders && !error)) return <Loading />
  return (
    <Screen title="Orders" nav wide>
      {error && <Note kind="error">{error}</Note>}
      {orders && orders.length === 0 && (
        <div className="center">
          <p className="dim">No orders yet.</p>
          <Link className="btn primary" href="/funds">Browse funds</Link>
        </div>
      )}
      <div className="grid">
        {orders?.map((o) => {
          const tag = ORDER_LABEL[o.next]
          return (
            <Link key={o.id} href={`/orders/${o.id}`} className="card link stack" style={{ gap: 8 }}>
              <span className="dim small">{o.fund.amc_name}</span>
              <strong>{o.fund.name}</strong>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{inr(o.amount)}{o.units ? <span className="dim small"> · {o.units} units</span> : null}</span>
                <span className={`badge ${tag.tone}`}>{tag.label}</span>
              </div>
              <span className="dim small">{fmtDateTime(o.created_at)} · One-time · {o.payment_mode === 'UPI' ? 'UPI' : 'Netbanking'}</span>
            </Link>
          )
        })}
      </div>
    </Screen>
  )
}
