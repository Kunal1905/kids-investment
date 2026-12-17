import { envOr } from '../env'

// Finds the signing public key of whoever signed a message, so we can check the signature.
// ONDC registry lookup: https://github.com/ONDC-Official/developer-docs/blob/main/registry/lookup.md
//   POST {registry}/ondc/lookup  { subscriber_id, ukId }  →  [{ signing_public_key, valid_until, … }]
// ONDC_TRUSTED_KEYS (JSON {"<subscriber_id>|<unique_key_id>": "<public key b64>"}) is checked first; used for
// local tests and as a pin for POA's key if the registry is down.

type CacheEntry = { key: string | null; until: number }
const g = globalThis as unknown as { __ondcKeys?: Map<string, CacheEntry> }
g.__ondcKeys ??= new Map()
const CACHE_MS = 60 * 60 * 1000
const MISS_CACHE_MS = 60 * 1000

function trustedKeys(): Record<string, string> {
  try { return JSON.parse(process.env.ONDC_TRUSTED_KEYS || '{}') } catch { return {} }
}

export async function lookupSigningKey(subscriberId: string, uniqueKeyId: string): Promise<string | null> {
  const id = `${subscriberId}|${uniqueKeyId}`
  const pinned = trustedKeys()[id]
  if (pinned) return pinned

  const cached = g.__ondcKeys!.get(id)
  if (cached && cached.until > Date.now()) return cached.key

  const registry = envOr('ONDC_REGISTRY_URL', 'https://preprod.registry.ondc.org')
  let key: string | null = null
  try {
    const res = await fetch(`${registry}/ondc/lookup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ subscriber_id: subscriberId, ukId: uniqueKeyId }),
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) {
      const rows = (await res.json()) as { signing_public_key?: string; valid_until?: string; ukId?: string; unique_key_id?: string }[]
      const row = (Array.isArray(rows) ? rows : []).find((r) =>
        r.signing_public_key && (!r.valid_until || new Date(r.valid_until).getTime() > Date.now()))
      key = row?.signing_public_key ?? null
    } else {
      console.error(`[ondc] registry lookup ${res.status} for ${id}`)
    }
  } catch (e) {
    console.error('[ondc] registry lookup failed', e)
    return null // network trouble: don't cache, try again on the next callback
  }
  g.__ondcKeys!.set(id, { key, until: Date.now() + (key ? CACHE_MS : MISS_CACHE_MS) })
  return key
}
