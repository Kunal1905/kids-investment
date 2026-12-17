import { z } from 'zod'
import { body, clientIp, handle, ok } from '@/lib/http'
import { sendOtp } from '@/lib/otp'

// Step 1: user enters the mobile number → OTP is created (printed to the server log for now).
const Body = z.object({
  phone: z.string().transform((p) => p.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number')),
})

export const POST = handle(async (req: Request) => {
  const { phone } = await body(req, Body)
  return ok({ sent: true, phone, ...(await sendOtp(phone, clientIp(req))) })
})
