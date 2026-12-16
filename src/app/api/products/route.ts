import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isAvailable: true, isRewardItem: false },
    select: {
      id: true,
      name: true,
      nameAm: true,
      nameOr: true,
      description: true,
      price: true,
      image: true,
      category: true,
      bonusPoints: true,
    },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  })

  return NextResponse.json({ products })
}
