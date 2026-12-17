import { userDataDb } from '@/lib/db'
import { ApiError, handle, ok } from '@/lib/http'
import { consoleGuard } from '@/lib/fp/store'

// GET /api/admin/fp/consent-contacts?account=mfia_… — the mobile and email FinPrim expects in `consent`:
// the investment account's folio_defaults communication phone / email (SEBI 2FA: OTP goes there).
export const GET = handle(async (req: Request) => {
  await consoleGuard()
  const account = new URL(req.url).searchParams.get('account')
  if (!account) throw new ApiError(400, 'validation_failed', 'account is required')
  const db = await userDataDb()
  const a = await db.collection('investment_accounts').findOne({ fp_id: account })
  if (!a) throw new ApiError(404, 'not_saved', 'This investment account is not saved in our DB — Fetch it first')
  const fd = (a.data?.folio_defaults ?? {}) as Record<string, string | null>
  const [phone, email] = await Promise.all([
    fd.communication_mobile_number ? db.collection('phone_numbers').findOne({ fp_id: fd.communication_mobile_number }) : null,
    fd.communication_email_address ? db.collection('email_addresses').findOne({ fp_id: fd.communication_email_address }) : null,
  ])
  return ok({
    isd_code: phone?.data?.isd ? String(phone.data.isd).replace(/^\+/, '') : null,
    mobile: phone?.data?.number ?? null,
    email: email?.data?.email ?? null,
    missing: [!fd.communication_mobile_number && 'mobile', !fd.communication_email_address && 'email'].filter(Boolean),
  })
})
