import { isProduction } from '../env'
import { lookupSigningKey } from './registry'
import { parseAuthorization, verifyAuthorization } from './sign'

export type SignatureCheck = { valid: boolean; skipped: boolean; reason?: string; subscriberId?: string }

/**
 * Checks the Authorization header of an incoming ONDC call against the sender's registered key.
 * ONDC_VERIFY_SIGNATURES=false turns checking off (development only; always on in production).
 */
export async function checkSignature(authorization: string | null, rawBody: string): Promise<SignatureCheck> {
  const enforce = isProduction() || process.env.ONDC_VERIFY_SIGNATURES !== 'false'
  const parsed = parseAuthorization(authorization)
  if (!parsed) return { valid: false, skipped: !enforce, reason: 'missing or malformed Authorization header' }
  const key = await lookupSigningKey(parsed.subscriberId, parsed.uniqueKeyId)
  if (!key) return { valid: false, skipped: !enforce, reason: `no public key for ${parsed.subscriberId}|${parsed.uniqueKeyId}`, subscriberId: parsed.subscriberId }
  let result
  try {
    result = verifyAuthorization(parsed, rawBody, key)
  } catch (e) {
    result = { ok: false as const, reason: `bad key or signature: ${(e as Error).message}` }
  }
  return result.ok
    ? { valid: true, skipped: false, subscriberId: parsed.subscriberId }
    : { valid: false, skipped: !enforce, reason: result.reason, subscriberId: parsed.subscriberId }
}
