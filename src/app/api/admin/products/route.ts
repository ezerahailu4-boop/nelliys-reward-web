import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { z } from 'zod'

const createSchema = z.object({
  name: z.string().min(1).max(120),
  category: z.string().min(1).max(60).optional().default('Coffee'),
  price: z.number().nonnegative(),
  bonusPoints: z.number().int().nonnegative().optional().default(0),
  rewardPoints: z.number().int().nonnegative().optional().default(0),
  description: z.string().max(500).optional().default(''),
  isAvailable: z.boolean().optional().default(true),
})

const patchSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(60).optional(),
  price: z.number().nonnegative().optional(),
  bonusPoints: z.number().int().nonnegative().optional(),
  rewardPoints: z.number().int().nonnegative().optional(),
  description: z.string().max(500).optional(),
  isAvailable: z.boolean().optional(),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error
  const products = await prisma.product.findMany({
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  })
  return NextResponse.json({ products })
}

export async function POST(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error
  try {
    const data = createSchema.parse(await req.json())
    const product = await prisma.product.create({
      data: {
        name: data.name,
        category: data.category,
        price: data.price,
        bonusPoints: data.bonusPoints,
        rewardPoints: data.rewardPoints,
        description: data.description,
        isAvailable: data.isAvailable,
        stock: 999,
      },
    })
    return NextResponse.json({ product }, { status: 201 })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid product data' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error
  try {
    const { id, name, category, price, bonusPoints, rewardPoints, description, isAvailable } = patchSchema.parse(await req.json())
    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(category !== undefined && { category }),
        ...(price !== undefined && { price }),
        ...(bonusPoints !== undefined && { bonusPoints }),
        ...(rewardPoints !== undefined && { rewardPoints }),
        ...(description !== undefined && { description }),
        ...(isAvailable !== undefined && { isAvailable }),
      },
    })
    return NextResponse.json({ product })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid product data' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error
  try {
    const { id } = await req.json()
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    await prisma.product.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}
