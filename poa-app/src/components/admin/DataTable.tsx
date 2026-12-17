'use client'

import { useMemo, useState } from 'react'

const get = (o: unknown, path: string): unknown => path.split('.').reduce<unknown>((v, k) => (v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined), o)
const show = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v))
const isDate = (k: string, v: unknown) => typeof v === 'string' && /_at$|^time$/.test(k) && !Number.isNaN(Date.parse(v))
const tone = (s: string) => (/success|successful|approved|active|completed|paid|confirmed/i.test(s) ? 'positive'
  : /fail|reject|cancel|reversed|expired|timedout/i.test(s) ? 'danger' : 'warning')

/** Surplo-style table: search, status filter, refresh, rows per page, pagination, CSV download. */
export function DataTable({ rows, columns, statusField, panField, onRefresh, onRowClick, loading, title }: {
  rows: Record<string, unknown>[]; columns: string[]; statusField?: string; title: string
  /** Field holding the investor's PAN; when set, the search box searches only by PAN. */
  panField?: string
  onRefresh?: () => void; onRowClick?: (row: Record<string, unknown>) => void; loading?: boolean
}) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [size, setSize] = useState(25)
  const [page, setPage] = useState(0)
  const cols = columns.length ? columns : [...new Set(rows.slice(0, 20).flatMap((r) => Object.keys(r)).filter((k) => !k.startsWith('_')))].slice(0, 8)
  const statuses = useMemo(() => (statusField ? [...new Set(rows.map((r) => String(get(r, statusField) ?? '')).filter(Boolean))] : []), [rows, statusField])
  const filtered = useMemo(() => rows.filter((r) => (!status || String(get(r, statusField!) ?? '') === status)
    && (!q || !panField || String(get(r, panField) ?? '').toUpperCase().includes(q.trim().toUpperCase()))), [rows, q, status, statusField, panField])
  const pages = Math.max(1, Math.ceil(filtered.length / size))
  const current = Math.min(page, pages - 1)
  const shown = filtered.slice(current * size, current * size + size)

  function download() {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const csv = [cols.join(','), ...filtered.map((r) => cols.map((c) => esc(show(get(r, c)))).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `${title.toLowerCase().replace(/\W+/g, '-')}.csv`
    a.click()
  }

  return (
    <div className="fpc-table-card">
      <div className="fpc-table-head">
        <strong>{title}</strong>
        <span className="dim small">{filtered.length} of {rows.length}</span>
        <span className="spacer" />
        {onRefresh && <button type="button" className="fpc-icon" title="Refresh" onClick={onRefresh} disabled={loading}>⟳</button>}
        <button type="button" className="fpc-icon" title="Download CSV" onClick={download} disabled={!filtered.length}>⤓</button>
      </div>
      {(panField || statusField) && <div className="fpc-table-tools">
        {panField && <input className="input" placeholder="Search by PAN, e.g. ABCPK3751L" value={q} maxLength={10}
          onChange={(e) => { setQ(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); setPage(0) }} />}
        {statusField && (
          <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
            <option value="">All statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
      </div>}
      <div className="fpc-table-wrap">
        <table className="fpc-table">
          <thead><tr>{cols.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr></thead>
          <tbody>
            {loading && <tr><td colSpan={cols.length} className="dim">Loading…</td></tr>}
            {!loading && shown.length === 0 && <tr><td colSpan={cols.length} className="dim">No rows</td></tr>}
            {!loading && shown.map((r, i) => (
              <tr key={i} onClick={onRowClick ? () => onRowClick(r) : undefined} className={onRowClick ? 'click' : ''}>
                {cols.map((c) => {
                  const v = get(r, c)
                  if (c === statusField && v) return <td key={c}><span className={`fpc-status ${tone(String(v))}`}>{String(v).replace(/_/g, ' ')}</span></td>
                  return <td key={c} title={show(v)}>{isDate(c, v) ? new Date(String(v)).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : show(v)}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="fpc-table-foot">
        <span className="dim small">Rows per page</span>
        <select className="input" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0) }}>
          {[25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <span className="spacer" />
        <span className="dim small">{filtered.length ? `${current * size + 1}–${Math.min(filtered.length, (current + 1) * size)} of ${filtered.length}` : '0'}</span>
        <button type="button" className="fpc-icon" disabled={current === 0} onClick={() => setPage(current - 1)}>‹</button>
        <button type="button" className="fpc-icon" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>›</button>
      </div>
    </div>
  )
}
