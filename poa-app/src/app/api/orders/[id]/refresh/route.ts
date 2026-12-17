import { handle, ok } from '@/lib/http'
import { findOwnOrder, orderView, sendStatus } from '@/lib/orders'
import { requireUser } from '@/lib/session'

/** POST — ONDC /status — ask POA for the latest state (answer arrives at on_status). */
export const POST = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser()
  const order = await findOwnOrder(user._id, (await ctx.params).id)
  await sendStatus(order._id)
  return ok({ order: await orderView(order._id) })
})
