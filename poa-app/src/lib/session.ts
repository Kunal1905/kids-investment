import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { ObjectId, type WithId, type Document } from 'mongodb'
import { appDb } from './db'
import { isProduction } from './env'
import { ApiError } from './http'

const COOKIE = 'poa_session'
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 days

const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex')

/** Creates a session row and sets the cookie. The cookie holds a random token; the DB only stores its hash. */
export async function startSession(userId: ObjectId, req: Request) {
  const token = crypto.randomBytes(32).toString('base64url')
  const now = new Date()
  await (await appDb()).collection('sessions').insertOne({
    user_id: userId,
    token_hash: hashToken(token),
    user_agent: req.headers.get('user-agent'),
    ip: req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? null,
    expires_at: new Date(now.getTime() + MAX_AGE_SECONDS * 1000),
    created_at: now,
  })
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: isProduction(), sameSite: 'lax', path: '/', maxAge: MAX_AGE_SECONDS,
  })
}

export async function endSession() {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (token) await (await appDb()).collection('sessions').deleteOne({ token_hash: hashToken(token) })
  store.delete(COOKIE)
}

/** The logged-in user, or a 401. Use at the top of every protected route. */
export async function requireUser(): Promise<WithId<Document>> {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) throw new ApiError(401, 'not_logged_in', 'Log in with your mobile number first')
  const db = await appDb()
  const session = await db.collection('sessions').findOne({ token_hash: hashToken(token), expires_at: { $gt: new Date() } })
  if (!session) throw new ApiError(401, 'session_expired', 'Your session expired. Log in again')
  const user = await (await appDb()).collection('users').findOne({ _id: session.user_id })
  if (!user) throw new ApiError(401, 'user_not_found', 'Log in again')
  return user
}
