import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { rateLimit } from '@/lib/rateLimit'
import crypto from 'crypto'

const ENV_POS_PIN = process.env.POS_PIN
if (!ENV_POS_PIN && process.env.NODE_ENV === 'production') {
  throw new Error('POS_PIN env var is required in production')
}
const POS_PIN = ENV_POS_PIN || '1234'

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(`pos-menu:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const pin = req.headers.get('x-pos-pin') || ''
  const pinBuf = Buffer.from(pin)
  const expectedBuf = Buffer.from(POS_PIN)
  const match = pinBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(pinBuf, expectedBuf)
  if (!match) return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })

  const [products, branches] = await Promise.all([
    prisma.product.findMany({
      where: { isAvailable: true },
      select: { id: true, name: true, category: true, price: true, bonusPoints: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    }),
    prisma.branch.findMany({
      where: { isActive: true },
      select: { id: true, name: true, address: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return NextResponse.json({ products, branches })
}
