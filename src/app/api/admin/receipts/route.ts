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

const ALLOWED_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'FLAGGED'] as const

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error
  const { searchParams } = new URL(req.url)
  const rawStatus = searchParams.get('status') || 'PENDING'

  const where =
    rawStatus === 'ALL'
      ? {}
      : ALLOWED_STATUSES.includes(rawStatus as any)
        ? { status: rawStatus as any }
        : { status: 'PENDING' as any }

  const receipts = await prisma.receipt.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, phone: true, email: true, tier: true, points: true } },
      branch: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return NextResponse.json({ receipts })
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
    return NextResponse.json({ success: true, receipt: result.receipt })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0]?.message }, { status: 400 })
    return NextResponse.json({ error: 'Failed to update receipt' }, { status: 500 })
  }
}
