import { NextRequest, NextResponse } from 'next/server'
import { requireAdminToken } from '@/lib/adminAuth'
import crypto from 'crypto'
import { z } from 'zod'

function getQrSecret(): string | null {
  const secret = process.env.RECEIPT_QR_SECRET
  if (!secret && process.env.NODE_ENV === 'production') return null
  return secret || 'dev-only-secret-do-not-use-in-prod'
}

const schema = z.object({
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
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const { receiptNumber, branchId, amount, items } = schema.parse(await req.json())

    const qrSecret = getQrSecret()
    if (!qrSecret) {
      return NextResponse.json({ error: 'RECEIPT_QR_SECRET is not configured' }, { status: 500 })
    }

    const ts = Date.now()
    const payload = `${receiptNumber}:${branchId}:${amount}:${ts}`
    const sig = crypto.createHmac('sha256', qrSecret).update(payload).digest('hex')

    // Omit redundant price field to keep the QR code compact and easy to scan
    const compactItems = items.map(({ name, qty }) => ({ name, qty }))
    const qrData = JSON.stringify({ type: 'receipt', receiptNumber, branchId, amount, items: compactItems, ts, sig })

    return NextResponse.json({ qrData })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Failed to generate QR' }, { status: 500 })
  }
}
