import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'
import { findCatalogReward } from '@/lib/rewardsCatalog'
import { z } from 'zod'
import { sendSMS, smsTemplates } from '@/lib/sms'
import { sendRewardRedeemedEmail } from '@/lib/email'
import crypto from 'crypto'

const schema = z.object({ rewardId: z.string().min(1) })

function generateRewardCode(): string {
  return `NLY-${crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6)}`
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  try {
    const { rewardId } = schema.parse(await req.json())
    const item = await findCatalogReward(rewardId)
    if (!item) return NextResponse.json({ error: 'Invalid reward' }, { status: 404 })

    const userId = (session!.user as any).id
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days

    let code = generateRewardCode()
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.reward.findUnique({ where: { code }, select: { id: true } })
      if (!exists) break
      code = generateRewardCode()
    }

    const reward = await prisma.$transaction(async (tx) => {
      const debited = await tx.user.updateMany({
        where: { id: userId, points: { gte: item.pointsCost } },
        data: { points: { decrement: item.pointsCost } },
      })
      if (debited.count === 0) {
        return null
      }

      const created = await tx.reward.create({
        data: {
          userId,
          rewardType: rewardId,
          title: item.title,
          pointsCost: item.pointsCost,
          value: item.value,
          code,
          expiresAt,
        },
      })

      await tx.transaction.create({
        data: {
          userId,
          type: 'redeemed',
          amount: -item.pointsCost,
          description: `Redeemed: ${item.title}`,
          reference: `reward:${code}`,
        },
      })

      return created
    })

    if (!reward) {
      return NextResponse.json({ error: 'Insufficient points' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { phone: true, email: true },
    })

    if (user?.phone) {
      sendSMS(user.phone, smsTemplates.rewardRedeemed(item.title))
        .then((r) => { if (!r.success) console.error('[sms] send failed:', r.error) })
        .catch((e) => console.error('[sms] send threw:', e))
    }
    if (user?.email) {
      sendRewardRedeemedEmail(user.email, item.title, code)
        .then((r) => { if (!r.success) console.error('[email] send failed:', r.error) })
        .catch((e) => console.error('[email] send threw:', e))
    }

    return NextResponse.json({ reward })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    return NextResponse.json({ error: 'Redemption failed' }, { status: 500 })
  }
}
