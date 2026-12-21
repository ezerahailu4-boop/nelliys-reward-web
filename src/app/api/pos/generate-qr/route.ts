import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { z } from 'zod'
import { rateLimit } from '@/lib/rateLimit'

const schema = z.object({
  pin: z.string().min(1),
  receiptNumber: z.string().min(1).max(50),
  branchId: z.string().min(1),
  amount: z.number().positive().max(100000),
  items: z.array(z.object({
    name: z.string().min(1).max(200),
    qty: z.number().int().positive().max(99),
    price: z.number().positive().max(100000),
  })).optional().default([]),
})

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(ip, 60, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const envQrSecret = process.env.RECEIPT_QR_SECRET
  const envPosPin = process.env.POS_PIN
  if (process.env.NODE_ENV === 'production' && (!envQrSecret || !envPosPin)) {
    return NextResponse.json({ error: 'POS secrets are not configured' }, { status: 500 })
  }
  const qrSecret = envQrSecret || 'dev-only-secret-do-not-use-in-prod'
  const posPin = envPosPin || '1234'

  try {
    const body = schema.parse(await req.json())

    // Verify PIN with timing-safe compare
    const pinBuf = Buffer.from(body.pin)
    const expectedBuf = Buffer.from(posPin)
    const match = pinBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(pinBuf, expectedBuf)
    if (!match) return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })

    const ts = Date.now()
    const payload = `${body.receiptNumber}:${body.branchId}:${body.amount}:${ts}`
    const sig = crypto.createHmac('sha256', qrSecret).update(payload).digest('hex')

    const qrData = JSON.stringify({
      type: 'receipt',
      receiptNumber: body.receiptNumber,
      branchId: body.branchId,
      amount: body.amount,
      // Omit redundant price field to keep the QR code compact and easy to scan
      items: body.items.map(({ name, qty }) => ({ name, qty })),
      ts,
      sig,
    })

    return NextResponse.json({ qrData })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Failed to generate QR' }, { status: 500 })
  }
}
