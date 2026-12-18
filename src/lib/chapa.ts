import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { calcTier } from '@/lib/auth'
import { notifyTierUpgrade } from '@/lib/notifications'

const CHAPA_BASE_URL = 'https://api.chapa.co/v1'

export function isChapaConfigured(): boolean {
  return Boolean(process.env.CHAPA_SECRET_KEY)
}

export async function initializeChapaPayment({
  amount,
  txRef,
  email,
  firstName,
  phoneNumber,
  callbackUrl,
  returnUrl,
  title = "Nelliy's Coffee Order",
  description = "Order Ahead payment at Nelliy's Coffee",
}: {
  amount: number
  txRef: string
  email?: string | null
  firstName: string
  phoneNumber?: string | null
  callbackUrl: string
  returnUrl: string
  title?: string
  description?: string
}): Promise<{ checkoutUrl: string }> {
  const secretKey = process.env.CHAPA_SECRET_KEY
  if (!secretKey) {
    throw new Error('CHAPA_SECRET_KEY is not configured')
  }

  const res = await fetch(`${CHAPA_BASE_URL}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: String(amount),
      currency: 'ETB',
      email: email || 'customer@nelliyrewards.com',
      first_name: firstName.split(' ')[0] || 'Customer',
      last_name: firstName.split(' ').slice(1).join(' ') || 'Member',
      ...(phoneNumber && { phone_number: phoneNumber }),
      tx_ref: txRef,
      callback_url: callbackUrl,
      return_url: returnUrl,
      customization: {
        title: title.slice(0, 16),
        description: description.slice(0, 50),
      },
    }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok || data?.status !== 'success' || !data?.data?.checkout_url) {
    throw new Error(data?.message || 'Failed to initialize Chapa payment')
  }

  return { checkoutUrl: data.data.checkout_url as string }
}

export async function verifyChapaTransaction(txRef: string): Promise<{
  verified: boolean
  amount?: number
  status?: string
  raw?: any
}> {
  const secretKey = process.env.CHAPA_SECRET_KEY
  if (!secretKey) {
    throw new Error('CHAPA_SECRET_KEY is not configured')
  }

  const res = await fetch(`${CHAPA_BASE_URL}/transaction/verify/${encodeURIComponent(txRef)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
    cache: 'no-store',
  })

  const data = await res.json().catch(() => ({}))
  const txStatus = data?.data?.status
  const verified = res.ok && data?.status === 'success' && txStatus === 'success'

  return {
    verified,
    amount: typeof data?.data?.amount === 'number' ? data.data.amount : parseFloat(data?.data?.amount || '0'),
    status: txStatus,
    raw: data,
  }
}

export function verifyChapaWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.CHAPA_WEBHOOK_SECRET || process.env.CHAPA_SECRET_KEY
  if (!secret || !signatureHeader) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(signatureHeader)
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

/**
 * Atomically marks a pending Chapa order as paid and credits points once.
 * Safe against concurrent webhook + return_url verify calls.
 */
export async function finalizePaidOrder(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      id: true,
      orderNumber: true,
      userId: true,
      totalAmount: true,
      pointsEarned: true,
      fulfillmentType: true,
      discountAmount: true,
      paymentStatus: true,
    },
  })

  if (!order) return { found: false as const }

  const result = await prisma.$transaction(async (tx) => {
    const marked = await tx.order.updateMany({
      where: { id: order.id, paymentStatus: { not: 'paid' } },
      data: { paymentStatus: 'paid', status: 'CONFIRMED' },
    })

    if (marked.count === 0) {
      return { alreadyPaid: true as const }
    }

    const updatedUser = await tx.user.update({
      where: { id: order.userId },
      data: {
        points: { increment: order.pointsEarned },
        totalSpent: { increment: order.totalAmount },
      },
      select: { points: true, tier: true },
    })

    await tx.transaction.create({
      data: {
        userId: order.userId,
        type: 'earned',
        amount: order.pointsEarned,
        description: `Order ${order.orderNumber} (${order.fulfillmentType === 'TO_GO' ? 'TO-GO' : 'Dine-In'})`,
        reference: order.orderNumber,
      },
    })

    await tx.notification.create({
      data: {
        userId: order.userId,
        type: 'points',
        title: 'Payment Confirmed!',
        message: `Order ${order.orderNumber} paid (${order.totalAmount} ETB). +${order.pointsEarned} pts credited!`,
      },
    })

    return { alreadyPaid: false as const, updatedUser }
  })

  if (!result.alreadyPaid && result.updatedUser) {
    const newTier = calcTier(result.updatedUser.points)
    if (newTier !== result.updatedUser.tier) {
      await prisma.user.update({ where: { id: order.userId }, data: { tier: newTier as any } })
      notifyTierUpgrade(order.userId).catch(() => {})
    }
  }

  return { found: true as const, order, alreadyPaid: result.alreadyPaid }
}
