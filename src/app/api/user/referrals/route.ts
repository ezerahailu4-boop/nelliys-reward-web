import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { REFERRAL_BONUS } from '@/lib/constants'

export async function GET() {
  const { error, session } = await requireAuth()
  if (error) return error

  const userId = (session!.user as any).id

  const referrals = await prisma.user.findMany({
    where: { referredBy: userId },
    select: { id: true, name: true, tier: true, points: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })

  const totalEarned = referrals.length * REFERRAL_BONUS

  return NextResponse.json({ referrals, totalEarned, count: referrals.length })
}
