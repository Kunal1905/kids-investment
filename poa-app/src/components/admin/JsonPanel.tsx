'use client'

import { useState } from 'react'

/** Collapsible, copyable JSON block. */
export function JsonPanel({ title, value, open = true }: { title: string; value: unknown; open?: boolean }) {
  const [copied, setCopied] = useState(false)
  const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return (
    <details className="fpc-json" open={open}>
      <summary>
        <span>{title}</span>
        <button type="button" className="fpc-link" onClick={(e) => { e.preventDefault(); navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200) }) }}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </summary>
      <pre>{text}</pre>
    </details>
  )
}

export type CallResult = {
  request: { method: string; path: string; body: unknown }; status: number; ms: number; response: unknown; saved: string[]; collection: string | null
}

/** What our API returned for one console call: status, time, what was saved, then FinPrim's response. */
export function ResultPanel({ result, error }: { result: CallResult | null; error?: string }) {
  if (error) return <div className="note error">{error}</div>
  if (!result) return null
  const okStatus = result.status >= 200 && result.status < 300
  return (
    <div className="fpc-result">
      <div className="fpc-meta">
        <span className={`fpc-pill ${okStatus ? 'ok' : 'bad'}`}>{result.status}</span>
        <code className="small">{result.request.method} {result.request.path}</code>
        <span className="dim small">{result.ms} ms</span>
        <span className="spacer" />
        {result.saved.length > 0 && <span className="fpc-pill ok">Saved to {result.collection}</span>}
      </div>
      <JsonPanel title="Response" value={result.response} />
      <JsonPanel title="Request body" value={result.request.body ?? '(no body)'} open={false} />
    </div>
  )
}
