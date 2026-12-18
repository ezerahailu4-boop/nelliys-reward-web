import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { rateLimit } from '@/lib/rateLimit'
import { z } from 'zod'

const createSchema = z.object({
  category: z.enum(['SERVICE', 'QUALITY', 'REWARDS', 'ORDER', 'SUGGESTION', 'COMPLAINT']).default('SERVICE'),
  rating: z.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(5, 'Please write at least 5 characters').max(2000),
  branchId: z.string().optional(),
  orderId: z.string().optional(),
})

export async function GET() {
  const { error, session } = await requireAuth()
  if (error) return error

  const userId = (session!.user as any).id
  const feedbacks = await prisma.feedback.findMany({
    where: { userId },
    include: {
      branch: { select: { id: true, name: true } },
      responses: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return NextResponse.json({ feedbacks })
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const userId = (session!.user as any).id
  if (!rateLimit(`feedback:${userId}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many feedback submissions. Please wait a bit.' }, { status: 429 })
  }

  try {
    const data = createSchema.parse(await req.json())

    if (data.branchId) {
      const branch = await prisma.branch.findUnique({ where: { id: data.branchId }, select: { id: true } })
      if (!branch) return NextResponse.json({ error: 'Invalid branch' }, { status: 400 })
    }

    if (data.orderId) {
      const order = await prisma.order.findFirst({ where: { id: data.orderId, userId }, select: { id: true } })
      if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const feedback = await prisma.feedback.create({
      data: {
        userId,
        category: data.category,
        rating: data.rating,
        comment: data.comment,
        branchId: data.branchId || null,
        orderId: data.orderId || null,
      },
      include: {
        branch: { select: { id: true, name: true } },
        responses: true,
      },
    })

    return NextResponse.json({ feedback }, { status: 201 })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid feedback' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to submit feedback' }, { status: 500 })
  }
}
