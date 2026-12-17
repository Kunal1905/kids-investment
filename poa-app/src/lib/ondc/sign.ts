import crypto, { type KeyObject } from 'node:crypto'

// ONDC request signing and verification.
// Spec: https://github.com/ONDC-Official/developer-docs/blob/main/registry/signing-verification.md
//   1. digest   = base64( BLAKE2b-512( raw request body ) )
//   2. string   = "(created): <unix>\n(expires): <unix>\ndigest: BLAKE-512=<digest>"
//   3. signature= base64( Ed25519.sign( string ) )
//   4. header   = Authorization: Signature keyId="<subscriber_id>|<unique_key_id>|ed25519",algorithm="ed25519",
//                 created="<unix>",expires="<unix>",headers="(created) (expires) digest",signature="<signature>"
// This file only uses node:crypto, so it can be run directly by scripts and tests.

const ED25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex')
const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex')
const X25519_SPKI_PREFIX = Buffer.from('302a300506032b656e032100', 'hex')

/** Ed25519 private key from base64: 32-byte seed, 64-byte libsodium key (seed + public), or PKCS#8 DER. */
export function signingPrivateKey(b64: string): KeyObject {
  const raw = Buffer.from(b64, 'base64')
  if (raw.length === 32 || raw.length === 64) {
    return crypto.createPrivateKey({ key: Buffer.concat([ED25519_PKCS8_PREFIX, raw.subarray(0, 32)]), format: 'der', type: 'pkcs8' })
  }
  return crypto.createPrivateKey({ key: raw, format: 'der', type: 'pkcs8' })
}

/** Ed25519 public key from base64: raw 32 bytes (as published in the ONDC registry) or SPKI DER. */
export function signingPublicKey(b64: string): KeyObject {
  const raw = Buffer.from(b64, 'base64')
  const der = raw.length === 32 ? Buffer.concat([ED25519_SPKI_PREFIX, raw]) : raw
  return crypto.createPublicKey({ key: der, format: 'der', type: 'spki' })
}

export const blake512 = (body: string | Buffer) => crypto.createHash('blake2b512').update(body).digest('base64')

export const signingString = (created: number, expires: number, digest: string) =>
  `(created): ${created}\n(expires): ${expires}\ndigest: BLAKE-512=${digest}`

/** Signs any text with the Ed25519 key, no hashing (used for the registry's site-verification request_id). */
export function signText(text: string, privateKeyB64: string): string {
  return crypto.sign(null, Buffer.from(text), signingPrivateKey(privateKeyB64)).toString('base64')
}

export type SignerConfig = { subscriberId: string; uniqueKeyId: string; privateKeyB64: string; ttlSeconds?: number }

/** Builds the Authorization header for an outgoing ONDC call. `body` must be the exact string that is sent. */
export function authorizationHeader(body: string, cfg: SignerConfig, now = Math.floor(Date.now() / 1000)): string {
  const created = now
  const expires = now + (cfg.ttlSeconds ?? 3600)
  const signature = crypto
    .sign(null, Buffer.from(signingString(created, expires, blake512(body))), signingPrivateKey(cfg.privateKeyB64))
    .toString('base64')
  return `Signature keyId="${cfg.subscriberId}|${cfg.uniqueKeyId}|ed25519",algorithm="ed25519",created="${created}",` +
    `expires="${expires}",headers="(created) (expires) digest",signature="${signature}"`
}

export type ParsedAuthorization = {
  subscriberId: string; uniqueKeyId: string; keyAlgorithm: string
  algorithm: string; created: number; expires: number; signature: string
}

/** Parses an ONDC Authorization header; null if it isn't one. */
export function parseAuthorization(header: string | null | undefined): ParsedAuthorization | null {
  if (!header) return null
  const parts = Object.fromEntries([...header.replace(/^Signature\s+/i, '').matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
  const [subscriberId, uniqueKeyId, keyAlgorithm] = (parts.keyId ?? '').split('|')
  if (!subscriberId || !uniqueKeyId || !parts.signature || !parts.created || !parts.expires) return null
  return {
    subscriberId, uniqueKeyId, keyAlgorithm: keyAlgorithm ?? '', algorithm: parts.algorithm ?? '',
    created: Number(parts.created), expires: Number(parts.expires), signature: parts.signature,
  }
}

export type VerifyResult = { ok: true } | { ok: false; reason: string }

/** Checks an incoming signature against the sender's public key (base64). `body` must be the raw request body. */
export function verifyAuthorization(parsed: ParsedAuthorization, body: string, publicKeyB64: string,
  now = Math.floor(Date.now() / 1000), skewSeconds = 60): VerifyResult {
  if (parsed.keyAlgorithm !== 'ed25519' || parsed.algorithm !== 'ed25519') return { ok: false, reason: 'algorithm mismatch' }
  if (parsed.created > now + skewSeconds) return { ok: false, reason: 'created is in the future' }
  if (parsed.expires < now - skewSeconds) return { ok: false, reason: 'signature expired' }
  const valid = crypto.verify(null, Buffer.from(signingString(parsed.created, parsed.expires, blake512(body))),
    signingPublicKey(publicKeyB64), Buffer.from(parsed.signature, 'base64'))
  return valid ? { ok: true } : { ok: false, reason: 'signature does not match' }
}

/**
 * Decrypts the registry's /on_subscribe challenge: X25519 shared secret (our encryption private key + the ONDC
 * registry's encryption public key), then AES-256-ECB. Keys are base64 DER (PKCS#8 private, SPKI public) or raw 32-byte public.
 */
export function decryptChallenge(challengeB64: string, ourEncryptionPrivateKeyB64: string, registryEncryptionPublicKeyB64: string): string {
  const privateKey = crypto.createPrivateKey({ key: Buffer.from(ourEncryptionPrivateKeyB64, 'base64'), format: 'der', type: 'pkcs8' })
  const pubRaw = Buffer.from(registryEncryptionPublicKeyB64, 'base64')
  const publicKey = crypto.createPublicKey({
    key: pubRaw.length === 32 ? Buffer.concat([X25519_SPKI_PREFIX, pubRaw]) : pubRaw, format: 'der', type: 'spki',
  })
  const shared = crypto.diffieHellman({ privateKey, publicKey })
  const decipher = crypto.createDecipheriv('aes-256-ecb', shared, null)
  return Buffer.concat([decipher.update(Buffer.from(challengeB64, 'base64')), decipher.final()]).toString('utf8')
}
