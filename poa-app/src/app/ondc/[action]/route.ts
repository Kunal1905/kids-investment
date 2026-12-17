import { after } from 'next/server'
import { appDb } from '@/lib/db'
import { ack, CALLBACK_ACTIONS, nack, type CallbackAction } from '@/lib/ondc/context'
import { applyCallback } from '@/lib/ondc/handlers'
import { logMessage } from '@/lib/ondc/messages'
import { checkSignature } from '@/lib/ondc/verify'

// POST /ondc/on_search | on_select | on_init | on_confirm | on_status | on_update
// Callbacks from POA (https://poa.cybrilla.com/docs/api). We must reply ACK/NACK at once; the work happens after().
// 1. read the raw body (the signature covers the exact bytes)  2. check the signature against the registry key
// 3. log to ondc_messages  4. reply ACK  5. update orders / fulfillments / payments / history.

type Ctx = { params: Promise<{ action: string }> }

export async function POST(req: Request, ctx: Ctx) {
  const { action } = await ctx.params
  if (!(CALLBACK_ACTIONS as readonly string[]).includes(action)) {
    return Response.json(nack('30000', `Unknown action ${action}`), { status: 404 })
  }

  const raw = await req.text()
  let body: { context?: { action?: string; transaction_id?: string; message_id?: string; bap_id?: string } }
  try { body = JSON.parse(raw) } catch {
    return Response.json(nack('30000', 'Body is not valid JSON', 'JSON-SCHEMA-ERROR'), { status: 400 })
  }
  const c = body.context
  const transactionId = c?.transaction_id ?? null
  const messageId = c?.message_id ?? null

  const sig = await checkSignature(req.headers.get('authorization'), raw)
  let reply: ReturnType<typeof ack> | ReturnType<typeof nack> = ack()
  let status = 200
  if (!sig.valid && !sig.skipped) {
    reply = nack('10001', `Invalid signature: ${sig.reason}`, 'POLICY-ERROR'); status = 401
  } else if (!c || c.action !== action || !transactionId || !messageId) {
    reply = nack('20000', 'context.action, transaction_id and message_id are required and must match the URL'); status = 400
  } else if (process.env.ONDC_SUBSCRIBER_ID && c.bap_id && c.bap_id !== process.env.ONDC_SUBSCRIBER_ID) {
    reply = nack('20000', `bap_id ${c.bap_id} is not us`); status = 400
  }

  const order = transactionId ? await (await appDb()).collection('orders').findOne({ transaction_id: transactionId }, { projection: { _id: 1 } }) : null
  await logMessage({
    direction: 'incoming', action, transaction_id: transactionId, message_id: messageId, order_id: order?._id ?? null,
    http_status: status, signature_valid: sig.skipped && !sig.valid ? null : sig.valid,
    ack: reply.message.ack.status, error: 'error' in reply ? reply.error.message : (sig.valid ? null : `signature not checked: ${sig.reason}`),
    body, response: reply,
  })

  if (status === 200) {
    after(() => applyCallback(action as CallbackAction, body as Parameters<typeof applyCallback>[1], order?._id ?? null)
      .catch((e) => console.error(`[ondc] ${action} handler failed`, e)))
  }
  const headers: HeadersInit = status === 401
    ? { 'WWW-Authenticate': `Signature realm="${process.env.ONDC_SUBSCRIBER_ID ?? 'bap'}",headers="(created) (expires) digest"` } : {}
  return Response.json(reply, { status, headers })
}
