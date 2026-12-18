import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { rateLimit } from '@/lib/rateLimit'
import crypto from 'crypto'

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(`pos-menu:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const envPin = process.env.POS_PIN
  if (!envPin && process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'POS_PIN is not configured' }, { status: 500 })
  }
  const expectedPin = envPin || '1234'

  const pin = req.headers.get('x-pos-pin') || ''
  const pinBuf = Buffer.from(pin)
  const expectedBuf = Buffer.from(expectedPin)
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
