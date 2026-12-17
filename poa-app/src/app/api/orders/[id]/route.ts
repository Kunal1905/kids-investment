import { handle, ok } from '@/lib/http'
import { cancelDraft, findOwnOrder, orderView } from '@/lib/orders'
import { requireUser } from '@/lib/session'

type Ctx = { params: Promise<{ id: string }> }

/** GET — order detail; `next` says which screen to show. The page polls this while POA works. */
export const GET = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const order = await findOwnOrder(user._id, (await ctx.params).id)
  return ok({ order: await orderView(order._id) })
})

/** DELETE — cancel an order POA hasn't created yet (DRAFT / form pending). Nothing is sent to POA. */
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const user = await requireUser()
  const order = await findOwnOrder(user._id, (await ctx.params).id)
  await cancelDraft(order._id)
  return ok({ order: await orderView(order._id) })
})
