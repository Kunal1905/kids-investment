import { ApiError, handle, ok } from '@/lib/http'
import { startKycCheck } from '@/lib/kyc'
import { requireUser } from '@/lib/session'

// After the KYC form is submitted (or later, while the KRA is still processing): start a new readiness check.
// POST /poa/pre_verifications, then poll GET /api/kyc/status.
export const POST = handle(async () => {
  const user = await requireUser()
  if (!user.pan) throw new ApiError(409, 'kyc_not_started', 'Start KYC first: POST /api/kyc/start')
  const pv = await startKycCheck(user)
  return ok({ pre_verification_id: pv.id, status: pv.status, next_step: 'poll GET /api/kyc/status' }, 201)
})
