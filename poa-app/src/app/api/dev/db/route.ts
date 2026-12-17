import { appDb, userDataDb } from '@/lib/db'
import { connection } from 'next/server'
import { consoleOpen } from '@/lib/env'
import { handle, ok } from '@/lib/http'

// DEVELOPMENT ONLY — row counts and the latest rows of each poa_user_data and poa_app table, for checking what each screen stored.
// Returns 404 in production unless CONSOLE_PASSWORD is set (then src/proxy.ts asks for it). Read-only.
const USER_TABLES = ['bank_accounts', 'investor_profiles', 'email_addresses', 'phone_numbers', 'addresses', 'related_parties', 'investment_accounts']
const TABLES = ['users', 'kyc_details', ...USER_TABLES, 'otp_requests', 'sessions', 'consents', 'pre_verifications', 'poa_api_logs',
  // ONDC orders
  'orders', 'order_items', 'order_fulfillments', 'order_payments', 'order_history', 'order_forms', 'mandates', 'poa_catalog', 'ondc_messages']
const SORT_BY: Record<string, string> = {
  poa_api_logs: 'created_at', otp_requests: 'created_at', sessions: 'created_at', ondc_messages: 'created_at', order_history: 'at',
}

export const GET = handle(async () => {
  await connection() // per request, not once at build time
  if (!consoleOpen()) return new Response('Not found', { status: 404 })
  const [db, userDb] = await Promise.all([appDb(), userDataDb()])
  const tables = await Promise.all(TABLES.map(async (name) => {
    const col = (USER_TABLES.includes(name) ? userDb : db).collection(name)
    const sortField = SORT_BY[name] ?? 'updated_at'
    const [count, latest] = await Promise.all([
      col.countDocuments(),
      col.find({}, { projection: name === 'kyc_details' || name === 'pre_verifications' ? { poa_object: 0 } : {} })
        .sort({ [sortField]: -1, _id: -1 }).limit(5).toArray(),
    ])
    return { name, count, latest }
  }))
  return ok({ database: `${userDb.databaseName} + ${db.databaseName}`, tables })
})
