// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Every ONDC FIS14 message this app builds or reads, in one place, so it can be checked against the docs.
// Shapes copied from the official lumpsum examples (release FIS14 2.1.0):
//   https://github.com/ONDC-Official/ONDC-FIS-Specifications/tree/release-FIS14-2.1.0/api/components/examples/mutual-funds
//   search  → search/…, on_search/on_search.json
//   select  → select/select-lumpsum.json            on_select → on_select/on_select-lumpsum.json
//   init    → init/init-lumpsum.json                on_init   → on_init/on_init-lumpsum-upi-uri.json
//   confirm → confirm/confirm-lumpsum.json          on_confirm→ on_confirm/on_confirm-lumpsum.json
//   status  → { order_id }                          on_status → on_status/on_status-lumpsum-psuccess.json
//   update  → update/update-lumpsum-new-payment.json on_update → on_update/on_update-lumpsum-psuccess-fsuccess.json
// POA notes: https://poa.cybrilla.com/docs/api (sandbox: amount ending 0 succeeds, ending 1 fails)
// Items marked CHECK are guesses where the examples don't say; confirm them with Cybrilla.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

type Tag = { descriptor?: { code?: string }; list?: { descriptor?: { code?: string }; value?: string }[] }

/** Every tag group with this code (e.g. FOLIO_INFORMATION appears once per folio). */
const tagGroups = (tags: Tag[] | undefined, code: string) => (tags ?? []).filter((t) => t.descriptor?.code === code)
const listValue = (group: Tag | undefined, code: string) => group?.list?.find((l) => l.descriptor?.code === code)?.value ?? null
const tagValue = (tags: Tag[] | undefined, group: string, code: string) => listValue(tagGroups(tags, group)[0], code)

/** Env vars needed before anything can be sent to POA. Empty list = connected. */
export function missingOndcConfig(): string[] {
  return ['ONDC_SUBSCRIBER_ID', 'ONDC_BAP_URI', 'ONDC_BPP_ID', 'ONDC_BPP_URI', 'ONDC_UNIQUE_KEY_ID', 'ONDC_SIGNING_PRIVATE_KEY', 'ONDC_ARN']
    .filter((k) => !process.env[k])
}

// ── Pieces shared by several messages ────────────────────────────────────────────────────────────────────────

/** Our distributor details (agent). EUIN is optional for execution-only orders. */
function agent() {
  return {
    ...(process.env.ONDC_EUIN ? { person: { id: `euin:${process.env.ONDC_EUIN}` } } : {}),
    organization: { creds: [{ id: process.env.ONDC_ARN!, type: process.env.ONDC_ARN_TYPE || 'ARN' }] }, // ARN or RIA
  }
}

/** BAP_TERMS tag sent with /search and /select. CHECK: which terms URL POA expects from us. */
function bapTerms() {
  const url = process.env.ONDC_STATIC_TERMS_URL || `${process.env.APP_BASE_URL ?? ''}/terms`
  return [{
    display: false,
    descriptor: { name: 'BAP Terms of Engagement', code: 'BAP_TERMS' },
    list: [
      { descriptor: { name: 'Static Terms (Transaction Level)', code: 'STATIC_TERMS' }, value: url },
      { descriptor: { name: 'Offline Contract', code: 'OFFLINE_CONTRACT' }, value: 'true' },
    ],
  }]
}

export type PayChoice = 'UPI' | 'NETBANKING'
/** UPI = intent / QR link (AUTH URI). Netbanking has no AUTH. */
export const authFor = (mode: PayChoice) => (mode === 'UPI' ? 'URI' : null)

function paymentMethod(mode: PayChoice) {
  const auth = authFor(mode)
  return {
    descriptor: { name: 'Payment Method', code: 'PAYMENT_METHOD' },
    list: [{ descriptor: { code: 'MODE' }, value: mode }, ...(auth ? [{ descriptor: { code: 'AUTH' }, value: auth }] : [])],
  }
}

export type SourceBank = { ifsc: string; accountNumber: string; holderName: string; accountType: string }

/** The payment block of /init and /update: amount + the bank the money comes from + method. */
function payment(amount: number, bank: SourceBank, mode: PayChoice) {
  return {
    collected_by: 'BPP',
    params: {
      amount: String(amount), currency: 'INR',
      source_bank_code: bank.ifsc, // the example uses the IFSC here
      source_bank_account_number: bank.accountNumber,
      source_bank_account_name: bank.holderName,
    },
    type: 'PRE_FULFILLMENT',
    tags: [
      // CHECK: example shows SAVINGS; we send our type upper-cased (SAVINGS / CURRENT / NRE_SAVINGS / NRO_SAVINGS).
      { descriptor: { name: 'Source bank account', code: 'SOURCE_BANK_ACCOUNT' },
        list: [{ descriptor: { name: 'Account Type', code: 'ACCOUNT_TYPE' }, value: bank.accountType.toUpperCase() }] },
      paymentMethod(mode),
    ],
  }
}

const inr = (amount: number) => ({ selected: { measure: { value: String(amount), unit: 'INR' } } })

// ── Requests we send ─────────────────────────────────────────────────────────────────────────────────────────

/** /search — ask POA for its catalog (schemes, plans, allowed transaction types). */
export function searchMessage() {
  return {
    intent: {
      category: { descriptor: { code: 'MUTUAL_FUNDS' } },
      fulfillment: { agent: { organization: agent().organization } },
      tags: bapTerms(),
    },
  }
}

export type SelectInput = {
  providerId: string; itemId: string; fulfillmentId: string; amount: number; pan: string
  form?: { id: string; submissionId: string } | null
}

/** /select — "I want ₹X of this plan as a lumpsum, for this PAN". fulfillmentId = the catalog's LUMPSUM fulfillment. */
export function selectMessage(s: SelectInput) {
  return {
    order: {
      provider: { id: s.providerId },
      items: [{ id: s.itemId, quantity: inr(s.amount), fulfillment_ids: [s.fulfillmentId] }],
      fulfillments: [{
        id: s.fulfillmentId, type: 'LUMPSUM',
        customer: { person: { id: `pan:${s.pan.toLowerCase()}` } }, // example uses lower case
        agent: agent(),
      }],
      // After the investor fills a form (new folio / KYC), the next /select carries its submission id.
      ...(s.form ? { xinput: { form: { id: s.form.id }, form_response: { submission_id: s.form.submissionId } } } : {}),
      tags: bapTerms(),
    },
  }
}

export type InitInput = SelectInput & {
  folio: string | null; ip: string | null; phone: string; mode: PayChoice; bank: SourceBank
}

/** /init — order details + investor consent (IP, 2FA phone) + how they will pay. Answer: order id, status CREATED. */
export function initMessage(s: InitInput) {
  const creds = [
    ...(s.folio ? [{ id: s.folio, type: 'FOLIO' }] : []), // no folio = new folio
    ...(s.ip ? [{ id: s.ip, type: 'IP_ADDRESS' }] : []),
  ]
  return {
    order: {
      provider: { id: s.providerId },
      items: [{ id: s.itemId, quantity: inr(s.amount), fulfillment_ids: [s.fulfillmentId] }],
      fulfillments: [{
        id: s.fulfillmentId, type: 'LUMPSUM',
        customer: { person: { id: `pan:${s.pan.toLowerCase()}`, ...(creds.length ? { creds } : {}) }, contact: { phone: s.phone } },
        agent: agent(),
      }],
      payments: [payment(s.amount, s.bank, s.mode)],
      ...(s.form ? { xinput: { form: { id: s.form.id }, form_response: { submission_id: s.form.submissionId } } } : {}),
    },
  }
}

export type ConfirmInput = {
  providerId: string; orderId: string; itemId: string; fulfillmentId: string; paymentId: string; amount: number; mode: PayChoice
}

/** /confirm — "go ahead with order <id>". Answer: ACCEPTED + payment link. */
export function confirmMessage(s: ConfirmInput) {
  return {
    order: {
      id: s.orderId,
      provider: { id: s.providerId },
      items: [{ id: s.itemId, quantity: inr(s.amount), fulfillment_ids: [s.fulfillmentId], payment_ids: [s.paymentId] }],
      fulfillments: [{ id: s.fulfillmentId, type: 'LUMPSUM', agent: agent() }],
      payments: [{ id: s.paymentId, collected_by: 'BPP', status: 'NOT-PAID', type: 'PRE_FULFILLMENT', tags: [paymentMethod(s.mode)] }],
    },
  }
}

/** /status — ask for the latest state of an order. */
export const statusMessage = (orderId: string) => ({ order_id: orderId })

/** /update — new payment attempt after a failed / expired one. Answer (on_update): a new payment with a new link. */
export function newPaymentMessage(orderId: string, amount: number, bank: SourceBank, mode: PayChoice) {
  return { update_target: 'order.payments', order: { id: orderId, payments: [payment(amount, bank, mode)] } }
}

// ── Callbacks we read ────────────────────────────────────────────────────────────────────────────────────────

type OndcItem = {
  id?: string; parent_item_id?: string; descriptor?: { name?: string; code?: string }; creator?: { descriptor?: { name?: string } }
  fulfillment_ids?: string[]; payment_ids?: string[]; tags?: Tag[]
  quantity?: { selected?: { measure?: { value?: string } }; allocated?: { measure?: { value?: string; unit?: string } } }
  price?: { value?: string }
}
type OndcFulfillment = { id?: string; type?: string; state?: { descriptor?: { code?: string } }; tags?: Tag[] }
type OndcPayment = {
  id?: string; status?: string; url?: string; tags?: Tag[]
  params?: { amount?: string; transaction_id?: string }
}
export type OndcOrder = {
  id?: string; status?: string; provider?: { id?: string }
  items?: OndcItem[]; fulfillments?: OndcFulfillment[]; payments?: OndcPayment[]
  quote?: { price?: { value?: string }; breakup?: { title?: string; price?: { value?: string } }[] }
  xinput?: { required?: boolean; form?: { id?: string; url?: string; mime_type?: string } }
  tags?: Tag[]
}

const num = (v: string | null | undefined) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v))

export type Folio = { number: string; holder_name: string | null; holding_pattern: string | null; created_on: string | null }

/** Plain view of an order from on_select / on_init / on_confirm / on_status / on_update (one item, lumpsum). */
export function readOrder(o: OndcOrder | undefined) {
  const item = o?.items?.[0]
  const f = o?.fulfillments?.[0]
  const folios: Folio[] = tagGroups(f?.tags, 'FOLIO_INFORMATION').map((g) => ({
    number: listValue(g, 'FOLIO_NUMBER') ?? '', holder_name: listValue(g, 'HOLDER_NAME'),
    holding_pattern: listValue(g, 'HOLDING_PATTERN'), created_on: listValue(g, 'CREATED_ON'),
  })).filter((x) => x.number)
  return {
    poa_order_id: o?.id ?? null,
    status: o?.status ?? null,
    provider_id: o?.provider?.id ?? null,
    item: item ? {
      id: item.id ?? null,
      name: item.descriptor?.name ?? null,
      amc_name: item.creator?.descriptor?.name ?? null,
      allocated_units: item.quantity?.allocated?.measure?.unit === 'MF_UNITS' ? num(item.quantity.allocated.measure.value) : null,
      nav: num(item.price?.value), // price per unit = NAV the units were allotted at
    } : null,
    fulfillment: f ? {
      id: f.id ?? null,
      state: f.state?.descriptor?.code ?? null,
      folios,
      rta_source_ref: tagValue(f.tags, 'EXTERNAL_REFS', 'RTA_SOURCE_REF'),
      thresholds: {
        amount_min: num(tagValue(f.tags, 'THRESHOLDS', 'AMOUNT_MIN')),
        amount_max: num(tagValue(f.tags, 'THRESHOLDS', 'AMOUNT_MAX')),
        amount_multiples: num(tagValue(f.tags, 'THRESHOLDS', 'AMOUNT_MULTIPLES')),
      },
    } : null,
    payments: (o?.payments ?? []).map((p) => ({
      id: p.id ?? null,
      status: p.status ?? null,
      url: p.url ? p.url.replace(/&amp;/g, '&') : null, // the examples HTML-escape the UPI link
      mode: tagValue(p.tags, 'PAYMENT_METHOD', 'MODE'),
      auth: tagValue(p.tags, 'PAYMENT_METHOD', 'AUTH'),
      amount: num(p.params?.amount),
      utr: p.params?.transaction_id ?? null,
      error: tagValue(p.tags, 'ERROR_INFORMATION', 'REASON_MESSAGE') ?? tagValue(p.tags, 'ERROR_INFORMATION', 'REASON_CODE'),
    })),
    quote: o?.quote ? {
      total: num(o.quote.price?.value),
      breakup: (o.quote.breakup ?? []).map((b) => ({ title: b.title ?? '', value: num(b.price?.value) })),
    } : null,
    form: o?.xinput?.form?.id ? {
      id: o.xinput.form.id, url: o.xinput.form.url ?? null, mime_type: o.xinput.form.mime_type ?? null,
      required: o.xinput.required === true,
    } : null,
  }
}
export type ReadOrder = ReturnType<typeof readOrder>

/** Catalog rows from on_search: one per scheme plan, with the fulfillments (transaction types) it allows. */
export function readCatalog(message: { catalog?: { providers?: { id?: string; items?: OndcItem[]; fulfillments?: OndcFulfillment[] }[] } }) {
  const rows = []
  for (const p of message.catalog?.providers ?? []) {
    const ff = new Map((p.fulfillments ?? []).map((f) => [f.id, f]))
    const schemes = new Map((p.items ?? []).filter((i) => i.descriptor?.code === 'SCHEME').map((i) => [i.id, i]))
    for (const i of p.items ?? []) {
      if (i.descriptor?.code !== 'SCHEME_PLAN' || !i.id) continue
      rows.push({
        poa_item_id: i.id,
        provider_id: p.id ?? null,
        parent_item_id: i.parent_item_id ?? null,
        isin: tagValue(i.tags, 'PLAN_IDENTIFIERS', 'ISIN'),
        name: i.descriptor?.name ?? null,
        amc_name: i.creator?.descriptor?.name ?? schemes.get(i.parent_item_id)?.creator?.descriptor?.name ?? null,
        plan: tagValue(i.tags, 'PLAN_OPTIONS', 'PLAN'),
        option: tagValue(i.tags, 'PLAN_OPTIONS', 'OPTION'),
        idcw_option: tagValue(i.tags, 'PLAN_OPTIONS', 'IDCW_OPTION'),
        rta_identifier: tagValue(i.tags, 'PLAN_IDENTIFIERS', 'RTA_IDENTIFIER'),
        amfi_identifier: tagValue(i.tags, 'PLAN_IDENTIFIERS', 'AMFI_IDENTIFIER'),
        fulfillments: (i.fulfillment_ids ?? []).map((id) => ff.get(id)).filter(Boolean).map((f) => ({
          id: f!.id, type: f!.type ?? null,
          thresholds: Object.fromEntries((tagGroups(f!.tags, 'THRESHOLDS')[0]?.list ?? []).map((l) => [l.descriptor?.code, l.value])),
        })),
        raw: i as Record<string, unknown>,
      })
    }
  }
  return rows
}
