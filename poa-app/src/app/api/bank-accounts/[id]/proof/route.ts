import { bankView, findOwnAccount, startBankCheck } from '@/lib/bank'
import { userDataDb } from '@/lib/db'
import { ApiError, handle, ok } from '@/lib/http'
import { poa } from '@/lib/poa'
import { requireUser } from '@/lib/session'

// When the bank check asks for proof (code bank_account_proof_required / uncertain; manual review is for NRE/NRO):
// 1. upload the file:            POST /poa/files  (purpose + file; pdf/jpeg/jpg/png, max 10 MB)
// 2. re-run the bank check with: bank_accounts[].value.bank_account_proof = file id
// https://poa.cybrilla.com/docs/additional-apis/files · …/pre-verifications#bank-account-hash
const TYPES = ['image/png', 'image/jpeg', 'application/pdf']
const MAX_BYTES = 10 * 1024 * 1024

export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser()
  const account = await findOwnAccount(user._id, (await ctx.params).id)
  if (account.verification_status === 'verified') throw new ApiError(409, 'already_verified', 'This account is already verified')

  const file = (await req.formData().catch(() => null))?.get('file')
  if (!(file instanceof File)) throw new ApiError(400, 'file_required', 'Send the proof as multipart field "file"')
  if (!TYPES.includes(file.type)) throw new ApiError(400, 'bad_file_type', 'Proof must be pdf, jpeg, jpg or png')
  if (file.size > MAX_BYTES) throw new ApiError(400, 'file_too_large', 'Proof must be 10 MB or smaller')

  const form = new FormData()
  form.append('purpose', 'bank account proof')
  form.append('file', file, file.name)
  const uploaded = await poa<{ id: string }>('POST', '/poa/files', { userId: user._id, form })
  await startBankCheck(user, account, uploaded.id)
  const fresh = (await (await userDataDb()).collection('bank_accounts').findOne({ _id: account._id }))!
  return ok({ bank_account: bankView(fresh), next_step: `poll GET /api/bank-accounts/${account._id}` })
})
