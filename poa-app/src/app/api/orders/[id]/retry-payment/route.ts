import { z } from 'zod'
import { body, handle, ok } from '@/lib/http'
import { findOwnOrder, orderView, sendNewPayment } from '@/lib/orders'
import { requireUser } from '@/lib/session'

const Body = z.object({ payment_mode: z.enum(['UPI', 'NETBANKING']).optional() })

/** POST — ONDC /update: a new payment link after a failed payment (optionally switching UPI ↔ netbanking). */
export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser()
  const order = await findOwnOrder(user._id, (await ctx.params).id)
  const input = await body(req, Body)
  await sendNewPayment(order._id, input.payment_mode)
  return ok({ order: await orderView(order._id) })
})
