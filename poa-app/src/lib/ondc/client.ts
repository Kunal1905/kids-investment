import { ApiError } from '../http'
import { env, envOr } from '../env'
import { buildContext, type OndcContext, type RequestAction } from './context'
import { logMessage } from './messages'
import { authorizationHeader } from './sign'
import type { ObjectId } from 'mongodb'

// Sends a signed ONDC request to POA. POA answers at once with ACK/NACK; the real answer arrives later at
// our /ondc/on_<action> callback with the same transaction_id and message_id.
// https://poa.cybrilla.com/docs/api  ·  signing: https://github.com/ONDC-Official/developer-docs/blob/main/registry/signing-verification.md

export type SendResult = { context: OndcContext; ack: 'ACK' }

export async function send(action: RequestAction, transactionId: string, message: unknown,
  opts: { orderId?: ObjectId | null; url?: string; withBpp?: boolean } = {}): Promise<SendResult> {
  const context = buildContext(action, transactionId, { withBpp: opts.withBpp })
  const payload = JSON.stringify({ context, message })
  const url = opts.url ?? `${(context.bpp_uri ?? envOr('ONDC_GATEWAY_URI', '')).replace(/\/$/, '')}/${action}`
  if (!url.startsWith('http')) throw new ApiError(500, 'ondc_not_configured', `No URL to send /${action} to (set ONDC_BPP_URI)`)

  const authorization = authorizationHeader(payload, {
    subscriberId: env('ONDC_SUBSCRIBER_ID'),
    uniqueKeyId: env('ONDC_UNIQUE_KEY_ID'),
    privateKeyB64: env('ONDC_SIGNING_PRIVATE_KEY'),
    ttlSeconds: 300,
  })

  let status: number | null = null
  let response: unknown = null
  let error: string | null = null
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization },
      body: payload,
      signal: AbortSignal.timeout(15_000),
    })
    status = res.status
    const text = await res.text()
    try { response = JSON.parse(text) } catch { response = text }
  } catch (e) {
    error = (e as Error).message
  }

  const r = response as { message?: { ack?: { status?: string } }; error?: { code?: string; message?: string } } | null
  const ack = r?.message?.ack?.status === 'ACK' ? 'ACK' : r?.message?.ack?.status === 'NACK' ? 'NACK' : null
  if (!error && ack !== 'ACK') error = r?.error?.message ?? `HTTP ${status}`

  await logMessage({
    direction: 'outgoing', action, transaction_id: transactionId, message_id: context.message_id,
    order_id: opts.orderId ?? null, http_status: status, ack, error, body: JSON.parse(payload), response,
  })

  if (ack !== 'ACK') {
    if (status === null || (status && status >= 500)) throw new ApiError(502, 'poa_unavailable', 'The fund platform is not reachable right now. Please try again.')
    throw new ApiError(400, 'poa_rejected', r?.error?.message ?? `POA did not accept /${action}`, r?.error)
  }
  return { context, ack: 'ACK' }
}
