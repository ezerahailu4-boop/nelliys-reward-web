import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { getRewardsCatalog } from '@/lib/rewardsCatalog'
import { z } from 'zod'

const createSchema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().max(300).optional().default(''),
  pointsCost: z.number().int().positive(),
  value: z.number().nonnegative().optional().default(0),
  category: z.string().min(1).max(40).optional().default('drink'),
})

const redeemVoucherSchema = z.object({
  code: z.string().min(4).max(32),
})

const deleteSchema = z.object({
  id: z.string().min(1),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const [catalog, vouchers] = await Promise.all([
    getRewardsCatalog(),
    prisma.reward.findMany({
      include: { user: { select: { name: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
  ])

  return NextResponse.json({ catalog, vouchers })
}

export async function POST(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const data = createSchema.parse(await req.json())
    const product = await prisma.product.create({
      data: {
        name: data.title,
        description: data.description,
        category: data.category,
        price: data.value,
        isAvailable: true,
        isRewardItem: true,
        rewardPoints: data.pointsCost,
        bonusPoints: 0,
        stock: 999,
      },
    })
    return NextResponse.json({ product }, { status: 201 })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid reward data' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create reward' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const { code } = redeemVoucherSchema.parse(await req.json())
    const normalized = code.trim().toUpperCase()
    const reward = await prisma.reward.findUnique({
      where: { code: normalized },
      include: { user: { select: { name: true, phone: true } } },
    })

    if (!reward) return NextResponse.json({ error: 'Voucher code not found' }, { status: 404 })
    if (reward.status === 'REDEEMED') {
      return NextResponse.json({ error: 'This voucher has already been redeemed' }, { status: 409 })
    }
    if (reward.status === 'EXPIRED' || (reward.expiresAt && reward.expiresAt < new Date())) {
      return NextResponse.json({ error: 'This voucher has expired' }, { status: 400 })
    }

    const redeemedAt = new Date()
    const claimed = await prisma.reward.updateMany({
      where: {
        id: reward.id,
        status: 'ACTIVE',
        OR: [{ expiresAt: null }, { expiresAt: { gt: redeemedAt } }],
      },
      data: { status: 'REDEEMED', redeemedAt },
    })
    if (claimed.count !== 1) {
      return NextResponse.json(
        { error: 'This voucher has already been redeemed or has expired' },
        { status: 409 },
      )
    }

    const updated = await prisma.reward.findUnique({
      where: { id: reward.id },
      include: { user: { select: { name: true, phone: true } } },
    })
    if (!updated) return NextResponse.json({ error: 'Voucher code not found' }, { status: 404 })

    return NextResponse.json({ reward: updated })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid voucher code' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to verify voucher' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const { id } = deleteSchema.parse(await req.json())
    await prisma.product.updateMany({
      where: { id, isRewardItem: true },
      data: { isAvailable: false },
    })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to delete reward' }, { status: 500 })
  }
}
