import { env } from '@/lib/env'
import { ApiError, handle } from '@/lib/http'
import { saveKycForm, type PoaKycForm } from '@/lib/kyc'
import { poa } from '@/lib/poa'
import { requireUser } from '@/lib/session'

// Where POA sends the investor's browser back after DigiLocker (`proof_details_callback_url` → /api/kyc/callback/proof)
// and after e-sign (`esign_callback_url` → /api/kyc/callback/esign). Refreshes the form from POA, then redirects to
// the KYC form screen, which shows the next step.
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ step: string }> }) => {
  const { step } = await ctx.params
  if (step !== 'proof' && step !== 'esign') throw new ApiError(404, 'unknown_step', 'Unknown callback')
  const base = env('APP_BASE_URL').replace(/\/$/, '')
  try {
    const user = await requireUser()
    if (user.latest_kyc_form_id) {
      const form = await poa<PoaKycForm>('GET', `/poa/kyc_forms/${user.latest_kyc_form_id}`, { userId: user._id })
      await saveKycForm(user, form)
    }
  } catch {
    // Not logged in on this browser, or POA busy: the form screen refreshes the status itself.
  }
  return Response.redirect(`${base}/kyc/form?returned=${step}`, 302)
})
