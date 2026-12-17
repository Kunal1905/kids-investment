import { ApiError, handle, ok } from '@/lib/http'
import { kycFormView, saveKycForm, type PoaKycForm } from '@/lib/kyc'
import { poa } from '@/lib/poa'
import { requireUser } from '@/lib/session'

// DigiLocker fetch failed → get a fresh DigiLocker link.
// POST /poa/kyc_forms/:id/retry_proof_details_fetch  https://poa.cybrilla.com/docs/additional-apis/kyc-forms#retry-proof-details-fetch-api
export const POST = handle(async () => {
  const user = await requireUser()
  if (!user.latest_kyc_form_id) throw new ApiError(404, 'no_kyc_form', 'No KYC form yet: POST /api/kyc/form')
  const form = await poa<PoaKycForm>('POST', `/poa/kyc_forms/${user.latest_kyc_form_id}/retry_proof_details_fetch`, { userId: user._id })
  await saveKycForm(user, form)
  return ok(kycFormView(form))
})
