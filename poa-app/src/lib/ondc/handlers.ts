import type { ObjectId } from 'mongodb'
import { appDb } from '../db'
import { applyOrderCallback, sendInit } from '../orders'
import type { CallbackAction } from './context'
import { readCatalog, readOrder, type OndcOrder } from './fis14'

// What a callback from POA changes in our tables. Runs after we have already replied ACK.
//   on_search → poa_catalog (ISIN → POA item id + allowed transaction types)
//   on_select / on_init / on_confirm / on_status / on_update → the order's rows (src/lib/orders.ts)
// States: https://github.com/ONDC-Official/ONDC-FIS-Specifications/blob/release-FIS14-2.1.0/api/components/docs/lifecycle-and-states.md

type CallbackBody = {
  context: { message_id?: string }
  message?: { order?: OndcOrder; catalog?: Parameters<typeof readCatalog>[0]['catalog'] }
  error?: { code?: string; message?: string }
}

export async function applyCallback(action: CallbackAction, body: CallbackBody, orderId: ObjectId | null): Promise<void> {
  if (action === 'on_search') return saveCatalog(body.message ?? {})
  if (!orderId) return // a transaction we don't know: only logged in ondc_messages

  const initNext = await applyOrderCallback(orderId, action, body.context.message_id ?? null, readOrder(body.message?.order), body.error ?? null)
  if (initNext) {
    // No form pending after on_select: carry on with /init using the payment the investor chose.
    await sendInit(orderId).catch((e) => console.error('[ondc] /init failed', e)) // saved on the order; page offers "Try again"
  }
}

async function saveCatalog(message: Parameters<typeof readCatalog>[0]) {
  const rows = readCatalog(message)
  if (!rows.length) return
  const now = new Date()
  await (await appDb()).collection('poa_catalog').bulkWrite(rows.map((r) => ({
    updateOne: { filter: { poa_item_id: r.poa_item_id }, update: { $set: { ...r, updated_at: now } }, upsert: true },
  })))
}
