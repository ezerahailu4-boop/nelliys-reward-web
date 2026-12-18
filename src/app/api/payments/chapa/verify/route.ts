import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { verifyChapaTransaction, finalizePaidOrder, isChapaConfigured } from '@/lib/chapa'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  if (!isChapaConfigured()) {
    return NextResponse.json({ error: 'Chapa is not configured' }, { status: 503 })
  }

  const { searchParams } = new URL(req.url)
  const txRef = searchParams.get('tx_ref')?.trim()
  if (!txRef) {
    return NextResponse.json({ error: 'Missing tx_ref' }, { status: 400 })
  }

  const userId = (session!.user as any).id
  const order = await prisma.order.findFirst({
    where: { orderNumber: txRef, userId },
    select: { id: true, orderNumber: true, totalAmount: true, pointsEarned: true, discountAmount: true, fulfillmentType: true, paymentStatus: true },
  })

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  if (order.paymentStatus === 'paid') {
    return NextResponse.json({ verified: true, order })
  }

  try {
    const check = await verifyChapaTransaction(txRef)
    if (!check.verified || (check.amount ?? 0) + 0.01 < order.totalAmount) {
      return NextResponse.json({
        verified: false,
        status: check.status || 'pending',
        error: 'Payment has not been completed yet',
      }, { status: 402 })
    }

    const finalized = await finalizePaidOrder(txRef)
    return NextResponse.json({ verified: true, order: finalized.found ? finalized.order : order })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Verification failed' }, { status: 500 })
  }
}
