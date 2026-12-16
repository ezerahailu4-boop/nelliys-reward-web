import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, calcTier } from '@/lib/auth'
import { sendSMS, smsTemplates } from '@/lib/sms'
import { BIRTHDAY_BONUS } from '@/lib/constants'
import { notifyTierUpgrade } from '@/lib/notifications'

export async function POST() {
  const { error, session } = await requireAuth()
  if (error) return error

  const userId = (session!.user as any).id
  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user?.birthday) return NextResponse.json({ error: 'No birthday set. Add it in Settings.' }, { status: 400 })

  const today = new Date()
  const bday = new Date(user.birthday)
  const isBirthday = today.getMonth() === bday.getMonth() && today.getDate() === bday.getDate()
  if (!isBirthday) return NextResponse.json({ error: 'Today is not your birthday!' }, { status: 400 })

  const thisYear = today.getFullYear()
  const yearStart = new Date(thisYear, 0, 1, 0, 0, 0, 0)
  const yearEnd = new Date(thisYear, 11, 31, 23, 59, 59, 999)
  const alreadyClaimed = await prisma.transaction.findFirst({
    where: {
      userId,
      type: 'bonus',
      description: { contains: 'Birthday' },
      createdAt: { gte: yearStart, lte: yearEnd },
    },
  })
  if (alreadyClaimed) return NextResponse.json({ error: 'Birthday reward already claimed this year!' }, { status: 400 })

  const [updatedUser] = await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { points: { increment: BIRTHDAY_BONUS } },
      select: { points: true, tier: true },
    }),
    prisma.transaction.create({
      data: { userId, type: 'bonus', amount: BIRTHDAY_BONUS, description: `🎂 Birthday Bonus — Happy Birthday ${user.name}!` },
    }),
  ])

  const newTier = calcTier(updatedUser.points)
  if (newTier !== updatedUser.tier) {
    await prisma.user.update({ where: { id: userId }, data: { tier: newTier as any } })
    notifyTierUpgrade(userId).catch(() => {})
  }

  sendSMS(user.phone, smsTemplates.birthday(user.name, BIRTHDAY_BONUS))
    .then((r) => { if (!r.success) console.error('[sms] send failed:', r.error) })
    .catch((e) => console.error('[sms] send threw:', e))

  return NextResponse.json({
    message: `🎂 Happy Birthday ${user.name}! ${BIRTHDAY_BONUS} bonus points added!`,
    points: BIRTHDAY_BONUS,
  })
}
