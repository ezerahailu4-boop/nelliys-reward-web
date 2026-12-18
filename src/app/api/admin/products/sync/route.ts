import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { FULL_MENU_ITEMS } from '@/lib/menuCatalog'

export async function POST(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  let created = 0, updated = 0

  for (const item of FULL_MENU_ITEMS) {
    const existing = await prisma.product.findFirst({ where: { name: item.name } })
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          price: item.price,
          bonusPoints: item.bonusPoints,
          rewardPoints: item.rewardPoints,
          category: item.category,
          description: item.description,
          isAvailable: true,
        },
      })
      updated++
    } else {
      await prisma.product.create({
        data: { ...item, isAvailable: true, isRewardItem: false, stock: 999 },
      })
      created++
    }
  }

  return NextResponse.json({ success: true, created, updated, total: FULL_MENU_ITEMS.length })
}
