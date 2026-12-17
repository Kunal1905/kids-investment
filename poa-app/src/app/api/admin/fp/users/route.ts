import { decrypt } from '@/lib/crypto'
import { appDb, userDataDb } from '@/lib/db'
import { handle, ok } from '@/lib/http'
import { consoleGuard } from '@/lib/fp/store'

// GET /api/admin/fp/users — app users for the "Acting for user" picker, with the details used to prefill
// FinPrim forms (development only: includes full PAN and the verified bank account).
export const GET = handle(async () => {
  await consoleGuard()
  const db = await userDataDb()
  const users = await (await appDb()).collection('users').find({}).sort({ created_at: -1 }).limit(200).toArray()
  const banks = await db.collection('bank_accounts').find({ _id: { $in: users.map((u) => u.default_bank_account_id).filter(Boolean) } }).toArray()
  return ok({
    users: users.map((u) => {
      const b = banks.find((x) => x._id.equals(u.default_bank_account_id))
      let accountNumber: string | null = null
      try { accountNumber = b ? decrypt(b.account_number_encrypted) : null } catch { accountNumber = null }
      return {
        id: u._id.toString(), phone: u.phone, name: u.name ?? null, pan: u.pan ?? null, date_of_birth: u.date_of_birth ?? null,
        email: u.email ?? null, onboarding_stage: u.onboarding_stage,
        bank: b ? { account_number: accountNumber, ifsc_code: b.ifsc_code, type: b.account_type, bank_name: b.bank_name ?? null } : null,
      }
    }),
  })
})
