import { PrismaClient } from '@prisma/client'
import { FULL_MENU_ITEMS } from '../src/lib/menuCatalog'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding full menu items with point pricing...')

  for (const item of FULL_MENU_ITEMS) {
    const existing = await prisma.product.findFirst({ where: { name: item.name } })

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          price: item.price,
          category: item.category,
          bonusPoints: item.bonusPoints,
          rewardPoints: item.rewardPoints,
          description: item.description,
          isAvailable: true,
        },
      })
    } else {
      await prisma.product.create({
        data: {
          ...item,
          isAvailable: true,
          isRewardItem: false,
          stock: 999,
        },
      })
    }
  }

  console.log(`✅ Seeded ${FULL_MENU_ITEMS.length} menu items`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
