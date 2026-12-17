import { z } from 'zod'
import { body, clientIp, handle, ok } from '@/lib/http'
import { createLumpsum, listOrders, orderView } from '@/lib/orders'
import { requireUser } from '@/lib/session'

const Body = z.object({
  isin: z.string().regex(/^IN[A-Z0-9]{10}$/, 'ISIN looks like INF179K01XX9'),
  amount: z.number().int('Enter whole rupees').positive(),
  payment_mode: z.enum(['UPI', 'NETBANKING']),
})

/** POST — new lumpsum order: saved as DRAFT, then ONDC /select if POA is connected. */
export const POST = handle(async (req: Request) => {
  const user = await requireUser()
  const input = await body(req, Body)
  const id = await createLumpsum(user, input, clientIp(req))
  return ok({ order: await orderView(id) }, 201)
})

/** GET — the user's orders, newest first. */
export const GET = handle(async () => {
  const user = await requireUser()
  return ok({ orders: await listOrders(user._id) })
})
