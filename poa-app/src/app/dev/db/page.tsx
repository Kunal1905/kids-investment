'use client'

import { useState } from 'react'
import { api, errorText, usePolling } from '@/lib/client'
import { Note, Screen } from '@/components/ui'

type Table = { name: string; count: number; latest: Record<string, unknown>[] }

// DEVELOPMENT ONLY — live view of what the app has stored in the poa_app database (refreshes every 5 s).
export default function DevDb() {
  const [data, setData] = useState<{ database: string; tables: Table[] } | null>(null)
  const [open, setOpen] = useState<string | null>('users')
  const [error, setError] = useState('')

  usePolling(async () => {
    try { setData(await api('/api/dev/db')); setError('') } catch (e) { setError(errorText(e)) }
    return false
  }, 5000, true)

  return (
    <Screen title="Database (dev only)" nav wide>
      <p className="dim small">Database <strong>{data?.database ?? '…'}</strong>. Newest rows first; refreshes every 5 seconds.</p>
      {error && <Note kind="error">{error}</Note>}
      <div className="grid" style={{ alignItems: "start" }}>
      {data?.tables.map((t) => (
        <div key={t.name} className="card stack">
          <button className="row" style={{ background: 'none', border: 0, cursor: 'pointer', textAlign: 'left' }} onClick={() => setOpen(open === t.name ? null : t.name)}>
            <strong>{t.name}</strong><span className="badge" style={{ marginLeft: 'auto' }}>{t.count} rows</span>
          </button>
          {open === t.name && (t.latest.length
            ? t.latest.map((row, i) => <pre key={i} className="json">{JSON.stringify(row, null, 2)}</pre>)
            : <span className="dim small">Empty</span>)}
        </div>
      ))}
      </div>
    </Screen>
  )
}
