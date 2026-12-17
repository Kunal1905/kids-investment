import crypto from 'node:crypto'
import { env, envOr } from '../env'

// The `context` block every ONDC message carries (https://poa.cybrilla.com/docs/schema/context).
// FIS14 = mutual funds; POA speaks version 2.1.0. transaction_id stays the same for one order's whole life
// (select → init → confirm → status); message_id is new for every request and is echoed back in its callback.

export const ONDC_DOMAIN = 'ONDC:FIS14'
export const ONDC_VERSION = '2.1.0'

/** Calls we send to POA (the seller / BPP). */
export const REQUEST_ACTIONS = ['search', 'select', 'init', 'confirm', 'status', 'update'] as const
/** Callbacks POA sends to us (the buyer / BAP). */
export const CALLBACK_ACTIONS = ['on_search', 'on_select', 'on_init', 'on_confirm', 'on_status', 'on_update'] as const
export type RequestAction = (typeof REQUEST_ACTIONS)[number]
export type CallbackAction = (typeof CALLBACK_ACTIONS)[number]

export type OndcContext = {
  location: { country: { code: string }; city: { code: string } }
  domain: string
  version: string
  action: string
  bap_id: string
  bap_uri: string
  bpp_id?: string
  bpp_uri?: string
  transaction_id: string
  message_id: string
  timestamp: string
  ttl: string
}

/** Our identity (BAP): subscriber_id is the domain registered with ONDC, bap_uri is where POA sends callbacks. */
export const bap = () => ({ id: env('ONDC_SUBSCRIBER_ID'), uri: env('ONDC_BAP_URI') })
/** POA's identity (BPP), given by Cybrilla after the Service Enablement Form. */
export const bpp = () => ({ id: env('ONDC_BPP_ID'), uri: env('ONDC_BPP_URI') })

export function buildContext(action: RequestAction, transactionId: string, opts: { withBpp?: boolean; ttl?: string } = {}): OndcContext {
  const me = bap()
  const ctx: OndcContext = {
    location: { country: { code: 'IND' }, city: { code: '*' } },
    domain: ONDC_DOMAIN,
    version: ONDC_VERSION,
    action,
    bap_id: me.id,
    bap_uri: me.uri,
    transaction_id: transactionId,
    message_id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ttl: opts.ttl ?? envOr('ONDC_TTL', 'PT30S'),
  }
  // /search may go to the gateway (no bpp); every other call goes straight to POA.
  if (opts.withBpp ?? action !== 'search') {
    const seller = bpp()
    ctx.bpp_id = seller.id
    ctx.bpp_uri = seller.uri
  }
  return ctx
}

export const newTransactionId = () => crypto.randomUUID()

/** The response every ONDC endpoint returns right away (https://poa.cybrilla.com/docs/api/ack). */
export const ack = () => ({ message: { ack: { status: 'ACK' as const } } })
export const nack = (code: string, message: string, type = 'CONTEXT-ERROR') =>
  ({ message: { ack: { status: 'NACK' as const } }, error: { type, code, message } })
