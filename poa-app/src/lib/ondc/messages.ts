import type { ObjectId } from 'mongodb'
import { appDb } from '../db'

// Log of every signed ONDC request we send and every callback we receive (collection `ondc_messages`).
// Kept in full because the ONDC message *is* the record of what was agreed with POA (amounts, folio, payment link).

export type OndcMessageLog = {
  direction: 'outgoing' | 'incoming'
  action: string
  transaction_id: string | null
  message_id: string | null
  order_id?: ObjectId | null
  http_status?: number | null
  signature_valid?: boolean | null
  ack?: 'ACK' | 'NACK' | null
  error?: string | null
  body: unknown
  response?: unknown
}

export async function logMessage(m: OndcMessageLog): Promise<ObjectId | null> {
  try {
    const db = await appDb()
    const { insertedId } = await db.collection('ondc_messages').insertOne({
      order_id: null, http_status: null, signature_valid: null, ack: null, error: null, response: null,
      ...m, created_at: new Date(),
    })
    return insertedId
  } catch (e) {
    console.error('[ondc] could not log message', e) // logging must never break the ONDC flow
    return null
  }
}
