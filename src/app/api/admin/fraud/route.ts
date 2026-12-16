import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { reviewReceipt } from '@/lib/receiptReview'
import { z } from 'zod'

const patchSchema = z.object({
  receiptId: z.string().cuid(),
  action: z.enum(['approve', 'reject']),
  reason: z.string().max(500).optional(),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const rawMin = parseFloat(searchParams.get('minScore') || '0.3')
  const minScore = Number.isFinite(rawMin) ? rawMin : 0.3

  const receipts = await prisma.receipt.findMany({
    where: {
      fraudScore: { gt: minScore },
      status: { in: ['PENDING', 'FLAGGED'] },
    },
    include: {
      user:   { select: { id: true, name: true, phone: true, email: true } },
      branch: { select: { id: true, name: true } },
    },
    orderBy: { fraudScore: 'desc' },
    take: 100,
  })

  const [total, highRisk, medRisk, reviewedToday] = await Promise.all([
    prisma.receipt.count({ where: { fraudScore: { gt: 0.3 } } }),
    prisma.receipt.count({ where: { fraudScore: { gt: 0.7 } } }),
    prisma.receipt.count({ where: { fraudScore: { gt: 0.3, lte: 0.7 } } }),
    prisma.receipt.count({
      where: {
        reviewedAt: { gte: new Date(new Date().setHours(0,0,0,0)) },
        status: { in: ['APPROVED', 'REJECTED'] },
      },
    }),
  ])

  return NextResponse.json({ receipts, stats: { total, highRisk, medRisk, reviewedToday } })
}

export async function PATCH(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const { receiptId, action, reason } = patchSchema.parse(await req.json())
    const result = await reviewReceipt({ receiptId, action, reason })
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status })
    }
    return NextResponse.json({ receipt: result.receipt })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0]?.message || 'Invalid request' }, { status: 400 })
    return NextResponse.json({ error: 'Failed to review receipt' }, { status: 500 })
  }
}
