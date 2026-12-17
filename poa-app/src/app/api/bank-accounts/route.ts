import { z } from 'zod'
import { bankView, startBankCheck } from '@/lib/bank'
import { recordConsent } from '@/lib/consents'
import { encrypt } from '@/lib/crypto'
import { userDataDb } from '@/lib/db'
import { ApiError, body, clientIp, handle, ok } from '@/lib/http'
import { bankSupport } from '@/lib/references'
import { requireUser } from '@/lib/session'

// Bank account, typed in by the user after KYC is verified, then verified by POA penny drop.
// POA has no "set up payment method" API: the mode chosen here (NETBANKING / UPI) is a preference used when the
// order is placed (/select → /init). Mandates (UPI Autopay / eNACH) are created during the first SIP order.
const Body = z.object({
  account_number: z.string().trim().regex(/^\d{9,18}$/, 'Account number is 9–18 digits'),
  ifsc_code: z.string().trim().toUpperCase().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'IFSC looks like HDFC0001234'),
  // https://poa.cybrilla.com/docs/additional-apis/pre-verifications#bank-account-hash (case-sensitive)
  account_type: z.enum(['savings', 'current', 'nre_savings', 'nro_savings']),
  preferred_payment_mode: z.enum(['NETBANKING', 'UPI']).optional(),
  consent: z.literal(true, 'Consent is required to verify the bank account'),
})

/** POST — save the account and start verification: POST /poa/pre_verifications */
export const POST = handle(async (req: Request) => {
  const user = await requireUser()
  if (user.kyc_status !== 'VERIFIED') {
    throw new ApiError(409, 'kyc_not_verified', 'Complete KYC before adding a bank account')
  }
  const input = await body(req, Body)
  const db = await userDataDb()
  const accounts = db.collection('bank_accounts')
  const last4 = input.account_number.slice(-4)
  // bank_accounts also holds accounts made only on FinPrim (from the console); those have no verification_status yet.
  const duplicate = await accounts.findOne({
    user_id: user._id, ifsc_code: input.ifsc_code, account_number_last4: last4, verification_status: { $exists: true, $ne: 'failed' },
  })
  if (duplicate) throw new ApiError(409, 'bank_account_exists', 'This bank account is already added')

  await recordConsent(user._id, 'bank_verification', clientIp(req))
  const now = new Date()
  const support = await bankSupport(input.ifsc_code) // netbanking / eNACH support from ref_bank_master
  const appFields = {
    user_id: user._id,
    account_number_encrypted: encrypt(input.account_number), account_number_last4: last4,
    ifsc_code: input.ifsc_code, account_type: input.account_type, ...support,
    preferred_payment_mode: input.preferred_payment_mode ?? null,
    verification_status: 'pending', verification_code: null, verification_reason: null,
    pre_verification_id: null, proof_file_id: null, is_default: false, verified_at: null,
    updated_at: now,
  }
  // The same account already made on FinPrim: add the app's fields to that document, so there is one per account.
  const onFinPrim = await accounts.findOne({ user_id: user._id, ifsc_code: input.ifsc_code, account_number_last4: last4, verification_status: { $exists: false } })
  const insertedId = onFinPrim
    ? (await accounts.updateOne({ _id: onFinPrim._id }, { $set: appFields }), onFinPrim._id)
    : (await accounts.insertOne({
      ...appFields, created_at: now,
      // The user's FinPrim investor profile, if one is made already (see lib/fp/store.ts).
      profile: (await db.collection('investor_profiles').findOne({ user_id: user._id }, { sort: { updated_at: -1 } }))?.fp_id ?? null,
    })).insertedId
  const account = (await accounts.findOne({ _id: insertedId }))!
  await startBankCheck(user, account)
  return ok({ bank_account: bankView((await accounts.findOne({ _id: insertedId }))!), next_step: `poll GET /api/bank-accounts/${insertedId}` }, 201)
})

/** GET — the user's bank accounts. */
export const GET = handle(async () => {
  const user = await requireUser()
  const rows = await (await userDataDb()).collection('bank_accounts').find({ user_id: user._id, verification_status: { $exists: true } }).sort({ created_at: -1 }).toArray()
  return ok({ bank_accounts: rows.map(bankView) })
})
