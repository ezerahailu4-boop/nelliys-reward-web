import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { calcPoints, calcTier } from '@/lib/auth'
import { toE164, isValidE164 } from '@/lib/phone'
import { notifyTierUpgrade } from '@/lib/notifications'
import { z } from 'zod'

const posOrderSchema = z.object({
  branchId: z.string().min(1),
  customerPhone: z.string().min(9).max(20),
  items: z.array(z.object({
    productId: z.string().min(1),
    qty: z.number().int().positive().max(99),
    price: z.number().nonnegative().optional(),
  })).min(1),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const [products, branches] = await Promise.all([
    prisma.product.findMany({
      where: { isAvailable: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    }),
    prisma.branch.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return NextResponse.json({ products, branches })
}

export async function POST(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const body = posOrderSchema.parse(await req.json())
    const normalizedPhone = toE164(body.customerPhone)
    if (!isValidE164(normalizedPhone)) {
      return NextResponse.json({ error: 'Invalid customer phone number' }, { status: 400 })
    }

    const [branch, customer, products] = await Promise.all([
      prisma.branch.findUnique({ where: { id: body.branchId } }),
      prisma.user.findUnique({ where: { phone: normalizedPhone }, select: { id: true, tier: true } }),
      prisma.product.findMany({
        where: { id: { in: body.items.map(i => i.productId) }, isAvailable: true },
      }),
    ])

    if (!branch) return NextResponse.json({ error: 'Branch not found' }, { status: 404 })
    if (!customer) return NextResponse.json({ error: 'Customer account not found for that phone number' }, { status: 404 })

    const productMap = new Map(products.map(p => [p.id, p]))
    for (const item of body.items) {
      if (!productMap.has(item.productId)) {
        return NextResponse.json({ error: `Invalid or unavailable product: ${item.productId}` }, { status: 400 })
      }
    }

    const totalAmount = body.items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!
      return sum + p.price * item.qty
    }, 0)

    const bonusPoints = body.items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!
      return sum + Math.max(p.bonusPoints || 0, p.rewardPoints || 0) * item.qty
    }, 0)

    const pointsEarned = calcPoints(totalAmount) + bonusPoints
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

    const [order, updatedUser] = await prisma.$transaction([
      prisma.order.create({
        data: {
          orderNumber,
          branchId: branch.id,
          userId: customer.id,
          totalAmount,
          pointsEarned,
          status: 'COMPLETED',
          paymentStatus: 'paid',
          items: {
            create: body.items.map((item) => ({
              productId: item.productId,
              quantity: item.qty,
              price: productMap.get(item.productId)!.price,
            })),
          },
        },
        include: {
          branch: { select: { name: true } },
          items: { include: { product: { select: { name: true } } } },
        },
      }),
      prisma.user.update({
        where: { id: customer.id },
        data: {
          points: { increment: pointsEarned },
          totalSpent: { increment: totalAmount },
        },
        select: { points: true, tier: true },
      }),
      prisma.transaction.create({
        data: {
          userId: customer.id,
          type: 'earned',
          amount: pointsEarned,
          description: `POS Order ${orderNumber} at ${branch.name}`,
          reference: orderNumber,
        },
      }),
    ])

    const newTier = calcTier(updatedUser.points)
    if (newTier !== updatedUser.tier) {
      await prisma.user.update({ where: { id: customer.id }, data: { tier: newTier as any } })
      notifyTierUpgrade(customer.id).catch(() => {})
    }

    return NextResponse.json({ order, pointsEarned })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid request' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create POS order' }, { status: 500 })
  }
}
