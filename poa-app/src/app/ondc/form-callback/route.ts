import { after, NextResponse, type NextRequest } from 'next/server'
import { appDb } from '@/lib/db'
import { resume } from '@/lib/orders'

// GET /ondc/form-callback?transaction_id&form_id&submission_id&status
// Where POA sends the investor back after an application/html form (KYC, DigiLocker, e-sign) during /select.
// https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/forms-and-redirects.md
// We note the submission_id on order_forms and send the next /select (with it) straight away.

const STATUSES = new Set(['SUBMITTED', 'FAILED', 'SUCCESS'])

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  const transactionId = q.get('transaction_id')
  const formId = q.get('form_id')
  const db = await appDb()
  const order = transactionId ? await db.collection('orders').findOne({ transaction_id: transactionId }) : null
  if (!order || !formId) return NextResponse.redirect(new URL('/funds', req.url))

  const status = (q.get('status') ?? '').toUpperCase()
  const next = STATUSES.has(status) ? status : 'SUBMITTED'
  const now = new Date()
  const before = await db.collection('order_forms').findOneAndUpdate(
    { order_id: order._id, form_id: formId },
    { $set: { status: next, submission_id: q.get('submission_id'), updated_at: now } },
  )
  if (before && before.status !== next) {
    await db.collection('order_history').insertOne({
      order_id: order._id, object: 'form', object_id: formId, from: before.status, to: next,
      action: 'form_callback', message_id: null, note: null, at: now,
    })
  }
  if (next !== 'FAILED' && q.get('submission_id') && order.status === 'FORMS_PENDING') {
    after(() => resume(order._id).catch((e) => console.error('[ondc] /select after form failed', e))) // error is saved on the order
  }
  return NextResponse.redirect(new URL(`/orders/${order._id}?form=${encodeURIComponent(formId)}`, req.url))
}
