import { prisma } from '@/lib/prisma'

export interface CatalogReward {
  id: string
  title: string
  pointsCost: number
  value: number
  emoji: string
  category: string
  description?: string
  isCustom?: boolean
}

export const DEFAULT_REWARDS_CATALOG: CatalogReward[] = [
  { id: 'free-espresso',   title: 'Free Espresso',       pointsCost: 1000,  value: 80,   emoji: '☕', category: 'drink' },
  { id: 'free-cappuccino', title: 'Free Cappuccino',      pointsCost: 1500,  value: 120,  emoji: '🥛', category: 'drink' },
  { id: 'free-latte',      title: 'Free Latte',           pointsCost: 1800,  value: 150,  emoji: '🍵', category: 'drink' },
  { id: 'free-croissant',  title: 'Free Croissant',       pointsCost: 1200,  value: 100,  emoji: '🥐', category: 'food' },
  { id: 'free-cake',       title: 'Free Slice of Cake',   pointsCost: 2500,  value: 200,  emoji: '🎂', category: 'food' },
  { id: 'discount-20',     title: '20% Off Next Order',   pointsCost: 3000,  value: 0,    emoji: '🏷️', category: 'discount' },
  { id: 'discount-50',     title: '50% Off Next Order',   pointsCost: 6000,  value: 0,    emoji: '🎫', category: 'discount' },
  { id: 'gift-card-100',   title: '100 ETB Gift Card',    pointsCost: 8000,  value: 100,  emoji: '🎁', category: 'gift' },
  { id: 'gift-card-200',   title: '200 ETB Gift Card',    pointsCost: 15000, value: 200,  emoji: '💝', category: 'gift' },
  { id: 'gift-card-500',   title: '500 ETB Gift Card',    pointsCost: 35000, value: 500,  emoji: '🎀', category: 'gift' },
  { id: 'sub-weekly',      title: 'Weekly Coffee Pass',   pointsCost: 5000,  value: 560,  emoji: '📅', category: 'subscription', description: '1 coffee/day for 7 days' },
  { id: 'sub-monthly',     title: 'Monthly Coffee Pass',  pointsCost: 18000, value: 2400, emoji: '🗓️', category: 'subscription', description: '1 coffee/day for 30 days' },
  { id: 'vip-upgrade',     title: 'VIP Day Pass',         pointsCost: 10000, value: 500,  emoji: '👑', category: 'vip' },
]

export async function getRewardsCatalog(): Promise<CatalogReward[]> {
  const customRewards = await prisma.product.findMany({
    where: { isRewardItem: true, isAvailable: true, rewardPoints: { gt: 0 } },
    orderBy: { createdAt: 'desc' },
  })

  const customItems: CatalogReward[] = customRewards.map((p) => ({
    id: p.id,
    title: p.name,
    pointsCost: p.rewardPoints,
    value: p.price,
    emoji: '🎁',
    category: p.category.toLowerCase(),
    description: p.description || undefined,
    isCustom: true,
  }))

  return [...customItems, ...DEFAULT_REWARDS_CATALOG]
}

export async function findCatalogReward(rewardId: string): Promise<CatalogReward | null> {
  const builtIn = DEFAULT_REWARDS_CATALOG.find((item) => item.id === rewardId)
  if (builtIn) return builtIn

  const custom = await prisma.product.findFirst({
    where: { id: rewardId, isAvailable: true, rewardPoints: { gt: 0 } },
  })
  if (!custom) return null

  return {
    id: custom.id,
    title: custom.isRewardItem ? custom.name : `Free ${custom.name}`,
    pointsCost: custom.rewardPoints,
    value: custom.price,
    emoji: '🎁',
    category: custom.category.toLowerCase(),
    description: custom.description || undefined,
    isCustom: custom.isRewardItem,
  }
}
