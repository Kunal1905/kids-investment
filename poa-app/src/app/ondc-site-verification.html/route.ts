import { env } from '@/lib/env'
import { signText } from '@/lib/ondc/sign'

// GET /ondc-site-verification.html — proves to the ONDC registry that we control our subscriber_id domain.
// The meta tag holds ONDC_REQUEST_ID (the request_id we send in /subscribe) signed with our Ed25519 signing key.
// https://github.com/ONDC-Official/developer-docs/blob/main/registry/Onboarding%20of%20Participants.md

export async function GET() {
  if (!process.env.ONDC_REQUEST_ID || !process.env.ONDC_SIGNING_PRIVATE_KEY) {
    return new Response('ONDC keys are not set up (run node scripts/ondc-keys.mjs)', { status: 404 })
  }
  const signed = signText(env('ONDC_REQUEST_ID'), env('ONDC_SIGNING_PRIVATE_KEY'))
  return new Response(
    `<html><head><meta name="ondc-site-verification" content="${signed}" /></head><body>ONDC Site Verification Page</body></html>`,
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  )
}
