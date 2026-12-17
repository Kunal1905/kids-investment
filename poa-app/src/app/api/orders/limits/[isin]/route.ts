import { userDataDb } from '@/lib/db'
import { handle, ok } from '@/lib/http'
import { amountLimits } from '@/lib/orders'
import { missingOndcConfig } from '@/lib/ondc/fis14'
import { requireUser } from '@/lib/session'
import { bankView } from '@/lib/bank'

/** GET — what the invest screen needs: amount limits for this user + fund, the bank that pays, whether POA is connected. */
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ isin: string }> }) => {
  const user = await requireUser()
  const { isin } = await ctx.params
  const bank = user.default_bank_account_id
    ? await (await userDataDb()).collection('bank_accounts').findOne({ _id: user.default_bank_account_id, user_id: user._id }) : null
  return ok({
    limits: await amountLimits(user._id, isin),
    bank_account: bank ? bankView(bank) : null,
    connected: missingOndcConfig().length === 0,
  })
})
