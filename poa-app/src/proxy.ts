import { timingSafeEqual } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'

// The FinPrim console (/admin, /api/admin) and the /dev viewer on a deployed site.
// Development: open. Production: 404, unless CONSOLE_PASSWORD is set and the app points at the FinPrim sandbox;
// then the browser asks for a password (HTTP Basic auth: any username, CONSOLE_PASSWORD as the password).
// These pages show investors' names, PANs, phones and emails and can place sandbox orders, so they are never left open.
// (Next 16 "proxy" = the old middleware: https://nextjs.org/docs/app/api-reference/file-conventions/proxy)

const isSandbox = () => process.env.FP_SANDBOX === 'true' || (process.env.FP_BASE_URL ?? '').includes('://s.finprim.com')

function passwordOk(header: string | null, password: string) {
  if (!header?.startsWith('Basic ')) return false
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8')
  const given = Buffer.from(decoded.slice(decoded.indexOf(':') + 1))
  const want = Buffer.from(password)
  return given.length === want.length && timingSafeEqual(given, want)
}

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== 'production') return NextResponse.next()
  const password = process.env.CONSOLE_PASSWORD
  if (!password || !isSandbox()) return new NextResponse('Not found', { status: 404 })
  if (passwordOk(request.headers.get('authorization'), password)) return NextResponse.next()
  return new NextResponse('Password required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="FinPrim console", charset="UTF-8"' } })
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/dev/:path*', '/api/dev/:path*'],
}
