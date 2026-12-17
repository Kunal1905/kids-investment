import { unstable_rethrow } from 'next/navigation'
import { z } from 'zod'

/** An error with an HTTP status and a stable code, turned into a JSON response by `handle()`. */
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message)
  }
}

export const ok = (data: unknown, status = 200) => Response.json(data, { status })

/** Wraps a route handler: ApiErrors become `{ error: { code, message } }`, anything else a 500. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args)
    } catch (e) {
      unstable_rethrow(e) // let Next.js's own control-flow errors (e.g. "this route is dynamic" at build time) through
      if (e instanceof ApiError) {
        return Response.json({ error: { code: e.code, message: e.message, details: e.details } }, { status: e.status })
      }
      console.error(e)
      return Response.json({ error: { code: 'internal_error', message: 'Something went wrong' } }, { status: 500 })
    }
  }
}

/** Parses the JSON body with a zod schema; a bad body is a 400 listing the fields that failed. */
export async function body<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T>> {
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    throw new ApiError(400, 'invalid_json', 'Request body must be JSON')
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    throw new ApiError(400, 'validation_failed', 'Some fields are missing or invalid', z.flattenError(parsed.error).fieldErrors)
  }
  return parsed.data
}

export function clientIp(req: Request): string | null {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || null
}
