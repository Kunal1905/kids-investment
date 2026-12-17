import crypto from 'node:crypto'
import { env } from './env'

// AES-256-GCM for sensitive values at rest (bank account numbers). DATA_ENCRYPTION_KEY = 32 random bytes, base64.
function key(): Buffer {
  const k = Buffer.from(env('DATA_ENCRYPTION_KEY'), 'base64')
  if (k.length !== 32) throw new Error('DATA_ENCRYPTION_KEY must be 32 bytes, base64-encoded (openssl rand -base64 32)')
  return k
}

export function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  return ['v1', iv.toString('base64'), cipher.getAuthTag().toString('base64'), data.toString('base64')].join(':')
}

export function decrypt(value: string): string {
  const [v, iv, tag, data] = value.split(':')
  if (v !== 'v1') throw new Error('Unknown encryption format')
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'))
  decipher.setAuthTag(Buffer.from(tag, 'base64'))
  return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8')
}
