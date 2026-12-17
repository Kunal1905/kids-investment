import type { ObjectId } from 'mongodb'
import { appDb } from './db'
import { env, envOr } from './env'
import { ApiError } from './http'
import { mask } from './poa'

// Client for FinPrim (Fintech Primitives, Cybrilla's partner API for the Cybrilla POA gateway).
// https://fintechprimitives.com/docs/api/cybrillapoa/
//   Token:  POST {FP_BASE_URL}/v2/auth/{FP_TENANT}/token  (client credentials, valid 30 min)
//   Calls:  {FP_BASE_URL}/v2/…, /api/pg/…, /api/oms/…, /api/onb/…  with `Authorization: Bearer` + `x-tenant-id`
// Every call is logged (masked) to `poa_api_logs` with service "finprim".

let cached: { token: string; expiresAt: number } | null = null

async function token(): Promise<string> {
  if (cached && Date.now() < cached.expiresAt - 60_000) return cached.token
  const res = await fetch(`${base()}/v2/auth/${env('FP_TENANT')}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({ client_id: env('FP_CLIENT_ID'), client_secret: env('FP_CLIENT_SECRET'), grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(20_000),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.access_token) throw new ApiError(502, 'finprim_login_failed', `Could not log in to FinPrim (HTTP ${res.status})`)
  cached = { token: data.access_token, expiresAt: Date.now() + (Number(data.expires_in) || 1800) * 1000 }
  return cached.token
}

const base = () => envOr('FP_BASE_URL', 'https://s.finprim.com').replace(/\/+$/, '')
export const isFpSandbox = () => process.env.FP_SANDBOX === 'true' || base().includes('://s.finprim.com')

export type FpResult = { status: number; data: unknown; ms: number; url: string }

/**
 * Calls FinPrim and returns the raw status + body (never throws for FinPrim's own 4xx/5xx, so the
 * console can show them). Network / login failures throw ApiError.
 */
export async function fpRaw(method: string, path: string,
  opts: { json?: unknown; form?: FormData; query?: Record<string, string>; userId?: ObjectId | null } = {}): Promise<FpResult> {
  const qs = opts.query && Object.keys(opts.query).length ? `?${new URLSearchParams(opts.query)}` : ''
  const url = `${base()}${path}${path.includes('?') && qs ? qs.replace('?', '&') : qs}`
  const headers: Record<string, string> = { Authorization: `Bearer ${await token()}`, 'x-tenant-id': env('FP_TENANT'), Accept: 'application/json' }
  let body: BodyInit | undefined
  if (opts.form) body = opts.form
  else if (opts.json !== undefined && method !== 'GET') { headers['Content-Type'] = 'application/json'; body = JSON.stringify(opts.json) }

  const started = Date.now()
  let status = 0
  let data: unknown = null
  let error: string | null = null
  try {
    const res = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(45_000) })
    status = res.status
    const text = await res.text()
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    if (res.status === 401) cached = null
  } catch (e) {
    error = (e as Error).message
  }
  const ms = Date.now() - started

  try {
    await (await appDb()).collection('poa_api_logs').insertOne({
      service: 'finprim', user_id: opts.userId ?? null, method, path: `fp:${path}${qs}`,
      http_status: status || null, duration_ms: ms,
      request: opts.form ? '(file upload)' : mask(opts.json ?? null), response: mask(data), error, created_at: new Date(),
    })
  } catch (e) {
    console.error('[finprim] could not write log', e)
  }

  if (error) throw new ApiError(502, 'finprim_unavailable', `FinPrim is not reachable: ${error}`)
  return { status, data, ms, url: url.replace(base(), '') }
}

/** Same as fpRaw but throws on non-2xx, with FinPrim's message. For app code (not the console). */
export async function fp<T = unknown>(method: string, path: string, opts: Parameters<typeof fpRaw>[2] = {}): Promise<T> {
  const r = await fpRaw(method, path, opts)
  if (r.status >= 200 && r.status < 300) return r.data as T
  const msg = (r.data as { error?: { message?: string }; message?: string } | null)?.error?.message
    ?? (r.data as { message?: string } | null)?.message ?? `FinPrim returned HTTP ${r.status}`
  if (r.status === 429) throw new ApiError(429, 'finprim_rate_limited', 'Too many requests to FinPrim. Try again shortly.')
  if (r.status >= 500 || r.status === 401 || r.status === 403) throw new ApiError(502, 'finprim_unavailable', msg)
  throw new ApiError(400, 'finprim_rejected', msg, r.data)
}
