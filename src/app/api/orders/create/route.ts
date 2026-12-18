import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, calcPoints, calcTier } from '@/lib/auth'
import { GOLD_TOGO_DISCOUNT_PCT } from '@/lib/constants'
import { notifyTierUpgrade } from '@/lib/notifications'
import { z } from 'zod'

const orderSchema = z.object({
  branchId: z.string().min(1),
  notes: z.string().max(500).optional(),
  paymentMethod: z.enum(['cash']).optional().default('cash'),
  fulfillmentType: z.enum(['TO_GO', 'DINE_IN']).optional().default('TO_GO'),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive().max(50),
  })).min(1),
})

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  try {
    const { items, branchId, notes, paymentMethod, fulfillmentType } = orderSchema.parse(await req.json())
    const userId = (session!.user as any).id

    const [branch, userRecord, products] = await Promise.all([
      prisma.branch.findFirst({ where: { id: branchId, isActive: true } }),
      prisma.user.findUnique({ where: { id: userId }, select: { tier: true } }),
      prisma.product.findMany({
        where: { id: { in: items.map((i) => i.productId) }, isAvailable: true },
      }),
    ])

    if (!branch) {
      return NextResponse.json({ error: 'Selected branch is unavailable' }, { status: 404 })
    }

    const productMap = new Map(products.map((p) => [p.id, p]))
    for (const item of items) {
      if (!productMap.has(item.productId)) {
        return NextResponse.json({ error: `Product not found or unavailable: ${item.productId}` }, { status: 400 })
      }
    }

    const subtotal = items.reduce((sum, item) => {
      return sum + productMap.get(item.productId)!.price * item.quantity
    }, 0)

    // Gold & VIP members receive 10% off all TO-GO orders
    const isGoldOrVip = userRecord && ['GOLD', 'VIP'].includes(userRecord.tier)
    const eligibleForTogoDiscount = fulfillmentType === 'TO_GO' && isGoldOrVip
    const discountAmount = eligibleForTogoDiscount
      ? Math.round(subtotal * (GOLD_TOGO_DISCOUNT_PCT / 100) * 100) / 100
      : 0
    const discountReason = eligibleForTogoDiscount ? 'GOLD_TOGO_10_PERCENT' : null
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100)

    const bonusPoints = items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!
      return sum + (p.bonusPoints || 0) * item.quantity
    }, 0)

    const pointsEarned = calcPoints(totalAmount) + bonusPoints
    const orderNumber = `ORD-${Date.now()}`

    const [order, updatedUser] = await prisma.$transaction([
      prisma.order.create({
        data: {
          orderNumber,
          userId,
          branchId: branch.id,
          fulfillmentType,
          subtotal,
          discountAmount,
          discountReason,
          totalAmount,
          pointsEarned,
          paymentMethod,
          notes,
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              price: productMap.get(i.productId)!.price,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      }),
      prisma.user.update({
        where: { id: userId },
        data: {
          points: { increment: pointsEarned },
          totalSpent: { increment: totalAmount },
        },
        select: { points: true, tier: true },
      }),
      prisma.transaction.create({
        data: {
          userId,
          type: 'earned',
          amount: pointsEarned,
          description: `Order ${orderNumber} (${fulfillmentType === 'TO_GO' ? 'TO-GO' : 'Dine-In'})`,
          reference: orderNumber,
        },
      }),
    ])

    const newTier = calcTier(updatedUser.points)
    if (newTier !== updatedUser.tier) {
      await prisma.user.update({ where: { id: userId }, data: { tier: newTier as any } })
      notifyTierUpgrade(userId).catch(() => {})
    }

    return NextResponse.json({
      order,
      pointsEarned,
      subtotal,
      discountAmount,
      discountReason,
      totalAmount,
    }, { status: 201 })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid order data' }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
