import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, calcPoints } from '@/lib/auth'
import { z } from 'zod'

const orderSchema = z.object({
  branchId: z.string().min(1),
  notes: z.string().max(500).optional(),
  paymentMethod: z.enum(['cash']).optional().default('cash'),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().positive().max(50),
  })).min(1),
})

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  try {
    const { items, branchId, notes, paymentMethod } = orderSchema.parse(await req.json())
    const userId = (session!.user as any).id

    const [branch, products] = await Promise.all([
      prisma.branch.findFirst({ where: { id: branchId, isActive: true } }),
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

    const totalAmount = items.reduce((sum, item) => {
      return sum + productMap.get(item.productId)!.price * item.quantity
    }, 0)

    const bonusPoints = items.reduce((sum, item) => {
      const p = productMap.get(item.productId)!
      return sum + Math.max(p.bonusPoints || 0, p.rewardPoints || 0) * item.quantity
    }, 0)

    const pointsEarned = calcPoints(totalAmount) + bonusPoints
    const orderNumber = `ORD-${Date.now()}`

    const order = await prisma.order.create({
        data: {
          orderNumber,
          userId,
          branchId: branch.id,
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
      })

    return NextResponse.json({ order, pointsEarned }, { status: 201 })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid order data' }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
