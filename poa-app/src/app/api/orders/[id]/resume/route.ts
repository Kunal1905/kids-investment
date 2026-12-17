import { handle, ok } from '@/lib/http'
import { findOwnOrder, orderView, resume } from '@/lib/orders'
import { requireUser } from '@/lib/session'

/** POST — ONDC /select or /init again — after connecting to POA, after a failed send, or after filling a form. */
export const POST = handle(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser()
  const order = await findOwnOrder(user._id, (await ctx.params).id)
  await resume(order._id)
  return ok({ order: await orderView(order._id) })
})
