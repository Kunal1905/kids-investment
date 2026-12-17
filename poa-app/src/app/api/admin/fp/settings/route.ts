import { clientIp, handle, ok } from '@/lib/http'
import { isFpSandbox } from '@/lib/finprim'
import { consoleGuard } from '@/lib/fp/store'

// GET /api/admin/fp/settings — sandbox flag, tenant, the caller's IP (default user_ip).
export const GET = handle(async (req: Request) => {
  await consoleGuard()
  return ok({ sandbox: isFpSandbox(), client_ip: [null, '::1', '::ffff:127.0.0.1'].includes(clientIp(req)) ? '127.0.0.1' : clientIp(req), tenant: process.env.FP_TENANT ?? null })
})
