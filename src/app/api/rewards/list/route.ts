import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { getRewardsCatalog } from '@/lib/rewardsCatalog'

export async function GET() {
  const { error, session } = await requireAuth()
  if (error) return error

  const userId = (session!.user as any).id
  const [user, rewards, catalog] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { points: true, tier: true },
    }),
    prisma.reward.findMany({
      where: { userId, status: 'ACTIVE' },
      orderBy: { createdAt: 'desc' },
    }),
    getRewardsCatalog(),
  ])

  return NextResponse.json({ rewards, catalog, userPoints: user?.points || 0 })
}
