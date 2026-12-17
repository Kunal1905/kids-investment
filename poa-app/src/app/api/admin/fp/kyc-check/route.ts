import { ApiError, handle, ok } from '@/lib/http'
import { kycOfAccount } from '@/lib/fp/kyc'
import { consoleGuard } from '@/lib/fp/store'

// GET /api/admin/fp/kyc-check?account=mfia_…[&fresh=1] — the KYC readiness of the investment account's investor
// (POA pre-verification, src/lib/fp/kyc.ts). Shown on console purchase / SIP Create before anything is sent.
export const GET = handle(async (req: Request) => {
  await consoleGuard()
  const q = new URL(req.url).searchParams
  const account = q.get('account')?.trim()
  if (!account) throw new ApiError(400, 'validation_failed', 'account is required', { account: ['Required'] })
  return ok(await kycOfAccount(account, q.get('fresh') === '1'))
})
