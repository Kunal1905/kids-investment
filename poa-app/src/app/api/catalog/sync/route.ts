import { ApiError, handle, ok } from '@/lib/http'
import { isProduction } from '@/lib/env'
import { send } from '@/lib/ondc/client'
import { newTransactionId } from '@/lib/ondc/context'
import { missingOndcConfig, searchMessage } from '@/lib/ondc/fis14'

// POST /api/catalog/sync — ONDC /search to POA; the catalog arrives at /ondc/on_search and fills poa_catalog.
// Admin only: open in development, needs header `x-admin-token: <ADMIN_TOKEN>` in production.
// https://poa.cybrilla.com/docs/api#discovery
export const POST = handle(async (req: Request) => {
  if (isProduction() && (!process.env.ADMIN_TOKEN || req.headers.get('x-admin-token') !== process.env.ADMIN_TOKEN)) {
    throw new ApiError(403, 'forbidden', 'Admin only')
  }
  const missing = missingOndcConfig()
  if (missing.length) throw new ApiError(503, 'ordering_not_connected', `Not connected to POA yet (missing ${missing.join(', ')})`)
  const { context } = await send('search', newTransactionId(), searchMessage(), { withBpp: true })
  return ok({ sent: true, transaction_id: context.transaction_id, note: 'The catalog arrives at /ondc/on_search and is saved in poa_catalog' })
})
