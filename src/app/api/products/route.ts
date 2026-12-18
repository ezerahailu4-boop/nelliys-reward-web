import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { FULL_MENU_ITEMS } from '@/lib/menuCatalog'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const dbProducts = await prisma.product.findMany({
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
        rewardPoints: true,
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })

    if (dbProducts.length > 0) {
      return NextResponse.json({ products: dbProducts, source: 'database' })
    }
  } catch {
    // Fall back to catalog preview if DB is unreachable
  }

  // Catalog preview (read-only fallback for browsing menu before DB seed)
  const fallback = FULL_MENU_ITEMS.map((item, idx) => ({
    id: `catalog-${idx}`,
    name: item.name,
    description: item.description,
    price: item.price,
    category: item.category,
    bonusPoints: item.bonusPoints,
    rewardPoints: item.rewardPoints,
    previewOnly: true,
  }))

  return NextResponse.json({ products: fallback, source: 'catalog' })
}
