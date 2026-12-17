import { handle, ok } from '@/lib/http'
import { refreshKycCheck } from '@/lib/kyc'
import { requireUser } from '@/lib/session'

// Polls the KYC check: GET /poa/pre_verifications/:id
// `next` tells the app what to show: kyc_done (skip the form) | kyc_form (fresh/modify) | fix_details | wait_for_kra | …
export const GET = handle(async () => {
  const user = await requireUser()
  return ok(await refreshKycCheck(user))
})
