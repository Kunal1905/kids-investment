import { handle, ok } from '@/lib/http'
import { endSession } from '@/lib/session'

export const POST = handle(async () => {
  await endSession()
  return ok({ logged_out: true })
})
