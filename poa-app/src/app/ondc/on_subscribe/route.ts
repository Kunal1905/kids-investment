import { env, envOr } from '@/lib/env'
import { logMessage } from '@/lib/ondc/messages'
import { decryptChallenge } from '@/lib/ondc/sign'

// POST /ondc/on_subscribe — the ONDC registry checks that we own our encryption key while we subscribe.
// It sends { subscriber_id, challenge } (encrypted with X25519 + AES-256-ECB); we reply { answer: <decrypted> }.
// https://github.com/ONDC-Official/developer-docs/blob/main/registry/Onboarding%20of%20Participants.md
// ONDC_REGISTRY_ENCRYPTION_PUBLIC_KEY = the registry's key for the environment (pre-prod / prod), from that page.

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { subscriber_id?: string; challenge?: string } | null
  if (!body?.challenge) return Response.json({ error: 'challenge is required' }, { status: 400 })
  try {
    const answer = decryptChallenge(body.challenge, env('ONDC_ENCRYPTION_PRIVATE_KEY'),
      envOr('ONDC_REGISTRY_ENCRYPTION_PUBLIC_KEY', 'MCowBQYDK2VuAyEARa/WcMCzNQp4DWjvTI4DK7vHL6EdaHqN4GjFIu9wxxM='))
    await logMessage({ direction: 'incoming', action: 'on_subscribe', transaction_id: null, message_id: null, body, response: { answer: '(hidden)' }, http_status: 200 })
    return Response.json({ answer })
  } catch (e) {
    await logMessage({ direction: 'incoming', action: 'on_subscribe', transaction_id: null, message_id: null, body, http_status: 400, error: (e as Error).message })
    return Response.json({ error: 'could not decrypt challenge' }, { status: 400 })
  }
}
