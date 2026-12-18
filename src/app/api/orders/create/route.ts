import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, calcTier } from '@/lib/auth'
import { calculateOrderTotals } from '@/lib/orderPricing'
import { initializeChapaPayment, isChapaConfigured } from '@/lib/chapa'
import { notifyTierUpgrade } from '@/lib/notifications'
import { z } from 'zod'

const orderSchema = z.object({
  branchId: z.string().min(1),
  notes: z.string().max(500).optional(),
  paymentMethod: z.enum(['cash', 'chapa']).optional().default('cash'),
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

    if (paymentMethod === 'chapa' && !isChapaConfigured()) {
      return NextResponse.json({ error: 'Online Chapa payment is not configured yet' }, { status: 503 })
    }

    const [branch, userRecord, products] = await Promise.all([
      prisma.branch.findFirst({ where: { id: branchId, isActive: true } }),
      prisma.user.findUnique({ where: { id: userId }, select: { tier: true, name: true, email: true, phone: true } }),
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

    const rawSubtotal = items.reduce((sum, item) => {
      return sum + productMap.get(item.productId)!.price * item.quantity
    }, 0)

    const bonusPoints = items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!
      return sum + (p.bonusPoints || 0) * item.quantity
    }, 0)

    const { subtotal, discountAmount, discountReason, totalAmount, pointsEarned } = calculateOrderTotals({
      subtotal: rawSubtotal,
      userTier: userRecord?.tier || 'BRONZE',
      fulfillmentType,
      bonusPoints,
    })

    const orderNumber = `ORD-${Date.now()}`

    // Online payment flow: create pending order, return Chapa checkoutUrl; points credit on verify/webhook
    if (paymentMethod === 'chapa') {
      const order = await prisma.order.create({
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
          paymentMethod: 'chapa',
          paymentStatus: 'pending',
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
      })

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin
      try {
        const { checkoutUrl } = await initializeChapaPayment({
          amount: totalAmount,
          txRef: orderNumber,
          email: userRecord?.email,
          firstName: userRecord?.name || 'Customer',
          phoneNumber: userRecord?.phone,
          callbackUrl: `${appUrl}/api/payments/chapa/webhook`,
          returnUrl: `${appUrl}/order?tx_ref=${encodeURIComponent(orderNumber)}`,
        })

        return NextResponse.json({
          order,
          checkoutUrl,
          paymentMethod: 'chapa',
          pointsEarned,
          subtotal,
          discountAmount,
          discountReason,
          totalAmount,
        }, { status: 201 })
      } catch (payErr: any) {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: 'CANCELLED', paymentStatus: 'failed' },
        }).catch(() => {})
        return NextResponse.json({ error: payErr?.message || 'Chapa initialization failed' }, { status: 502 })
      }
    }

    // Cash on pickup flow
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
          paymentMethod: 'cash',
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
      paymentMethod: 'cash',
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
