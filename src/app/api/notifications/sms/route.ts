import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { sendSMS } from '@/lib/sms'
import { requireAdminToken } from '@/lib/adminAuth'
import { rateLimit } from '@/lib/rateLimit'

const schema = z.object({
  phone: z.string().min(9).max(20),
  message: z.string().min(1).max(1000),
})

export async function POST(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(`admin-sms:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const { phone, message } = schema.parse(await req.json())

    if (!process.env.TEXTBEE_API_KEY || !process.env.TEXTBEE_DEVICE_ID) {
      return NextResponse.json({ error: 'SMS gateway not configured' }, { status: 503 })
    }

    const result = await sendSMS(phone, message)
    return NextResponse.json(result, { status: result.success ? 200 : 500 })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid request' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to send SMS' }, { status: 500 })
  }
}
