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
