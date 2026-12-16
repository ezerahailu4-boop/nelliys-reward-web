import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { calcTier } from '@/lib/auth'
import { notifyTierUpgrade } from '@/lib/notifications'
import { z } from 'zod'

const patchSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const search = searchParams.get('search') || ''
  const page   = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)
  const limit  = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50') || 50))
  const skip   = (page - 1) * limit

  const where: any = {}
  if (status && status !== 'ALL') where.status = status
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { user: { name: { contains: search, mode: 'insensitive' } } },
      { user: { phone: { contains: search } } },
    ]
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user:   { select: { id: true, name: true, phone: true, email: true } },
        branch: { select: { id: true, name: true } },
        items:  { include: { product: { select: { name: true, price: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
  ])

  return NextResponse.json({ orders, total, page, limit })
}

export async function PATCH(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const { orderId, status } = patchSchema.parse(await req.json())
    const result = await prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id: orderId } })
      if (!current) return { error: 'Order not found', statusCode: 404 as const }
      if (current.status === status) {
        return {
          order: await tx.order.findUnique({
            where: { id: orderId },
            include: { user: { select: { name: true, phone: true } }, branch: { select: { name: true } } },
          }),
          awarded: null,
        }
      }
      if (current.status === 'CANCELLED' || current.status === 'COMPLETED') {
        return { error: `Cannot change an order that is ${current.status.toLowerCase()}`, statusCode: 409 as const }
      }

      const claimed = await tx.order.updateMany({
        where: { id: orderId, status: current.status },
        data: { status, ...(status === 'COMPLETED' ? { paymentStatus: 'paid' } : {}) },
      })
      if (claimed.count !== 1) return { error: 'Order status changed; refresh and try again', statusCode: 409 as const }

      let updatedUser: { points: number; tier: string } | null = null
      if (status === 'COMPLETED') {
        // Older orders were credited when they were created. Avoid awarding those a second time.
        const priorAward = await tx.transaction.findFirst({
          where: { userId: current.userId, type: 'earned', reference: { in: [current.id, current.orderNumber] } },
          select: { id: true },
        })
        if (!priorAward) {
          updatedUser = await tx.user.update({
            where: { id: current.userId },
            data: {
              points: { increment: current.pointsEarned },
              totalSpent: { increment: current.totalAmount },
            },
            select: { points: true, tier: true },
          })
          await tx.transaction.create({
            data: {
              userId: current.userId,
              type: 'earned',
              amount: current.pointsEarned,
              description: `Order ${current.orderNumber}`,
              reference: current.orderNumber,
            },
          })
        }
      }

      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { user: { select: { name: true, phone: true } }, branch: { select: { name: true } } },
      })
      return { order, awarded: updatedUser }
    })
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.statusCode })
    if (result.awarded) {
      const newTier = calcTier(result.awarded.points)
      if (newTier !== result.awarded.tier) {
        await prisma.user.update({ where: { id: result.order!.userId }, data: { tier: newTier as any } })
        notifyTierUpgrade(result.order!.userId).catch(() => {})
      }
    }
    return NextResponse.json({ order: result.order })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid status' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}
