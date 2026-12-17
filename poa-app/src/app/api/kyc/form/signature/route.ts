import { ApiError, handle, ok } from '@/lib/http'
import { kycFormView, saveKycForm, type PoaKycForm } from '@/lib/kyc'
import { poa } from '@/lib/poa'
import { requireUser } from '@/lib/session'

// Upload the signature photo (multipart field `file`: png / jpg / jpeg / pdf, up to 5 MB).
// POST /poa/kyc_forms/:id/signature  https://poa.cybrilla.com/docs/additional-apis/kyc-forms#upload-signature-to-kyc-form-api
const TYPES = ['image/png', 'image/jpeg', 'application/pdf']
const MAX_BYTES = 5 * 1024 * 1024

export const POST = handle(async (req: Request) => {
  const user = await requireUser()
  if (!user.latest_kyc_form_id) throw new ApiError(404, 'no_kyc_form', 'No KYC form yet: POST /api/kyc/form')
  const file = (await req.formData().catch(() => null))?.get('file')
  if (!(file instanceof File)) throw new ApiError(400, 'file_required', 'Send the signature as multipart field "file"')
  if (!TYPES.includes(file.type)) throw new ApiError(400, 'bad_file_type', 'Signature must be png, jpg, jpeg or pdf')
  if (file.size > MAX_BYTES) throw new ApiError(400, 'file_too_large', 'Signature must be 5 MB or smaller')

  const form = new FormData()
  form.append('file', file, file.name)
  const updated = await poa<PoaKycForm>('POST', `/poa/kyc_forms/${user.latest_kyc_form_id}/signature`, { userId: user._id, form })
  await saveKycForm(user, updated)
  return ok(kycFormView(updated))
})
