import { handle, ok } from '@/lib/http'
import { findOwnOrder, orderView, sendConfirm } from '@/lib/orders'
import { requireUser } from '@/lib/session'

/** POST — ONDC /confirm — the investor confirmed the quote; POA answers on_confirm with the payment link. */
export const POST = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser()
  const order = await findOwnOrder(user._id, (await ctx.params).id)
  await sendConfirm(order._id)
  return ok({ order: await orderView(order._id) })
})
