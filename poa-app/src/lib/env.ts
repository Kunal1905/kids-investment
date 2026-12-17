/** Reads a required environment variable at call time (not import time), so `next build` works without a .env. */
export function env(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set. Add it to .env.local (see .env.example).`)
  return value
}

export function envOr(name: string, fallback: string): string {
  return process.env[name] || fallback
}

export const isProduction = () => process.env.NODE_ENV === 'production'

// ── Test switches for a deployed sandbox build (e.g. Vercel). Each works only against the FinPrim / POA sandbox. ──
/** The sandbox: FP_SANDBOX=true or FinPrim's sandbox host. */
export const isSandbox = () => process.env.FP_SANDBOX === 'true' || (process.env.FP_BASE_URL ?? '').includes('://s.finprim.com')

/** TEST_LOGIN_CODE=123456: every phone number's OTP is this code and no SMS is sent. Sandbox only; off when unset. */
export function testLoginCode(): string | null {
  const code = process.env.TEST_LOGIN_CODE?.trim()
  return code && /^\d{6}$/.test(code) && isSandbox() ? code : null
}

/** The FinPrim console and /dev viewer: always in development; in production only with CONSOLE_PASSWORD set (sandbox only). */
export const consoleOpen = () => !isProduction() || (!!process.env.CONSOLE_PASSWORD && isSandbox())
