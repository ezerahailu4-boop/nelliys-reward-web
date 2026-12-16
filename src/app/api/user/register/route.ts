import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { generateReferralCode, calcTier } from '@/lib/auth'
import { sendSMS, smsTemplates } from '@/lib/sms'
import { sendWelcomeEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rateLimit'
import { WELCOME_BONUS, REFERRAL_BONUS } from '@/lib/constants'
import { notifyReferral } from '@/lib/notifications'
import { toE164, isValidE164 } from '@/lib/phone'
import { verifyFirebaseToken } from '@/lib/firebase'

const schema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().min(9).max(15),
  password: z.string().min(8).max(72),
  referralCode: z.string().optional(),
  firebaseToken: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? 'unknown'
  if (!rateLimit(ip, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }
  try {
    const body = await req.json()
    const data = schema.parse(body)
    data.phone = toE164(data.phone)

    if (!isValidE164(data.phone)) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ phone: data.phone }, ...(data.email ? [{ email: data.email }] : [])] },
    })
    if (existing) return NextResponse.json({ error: 'Account already exists with this phone or email' }, { status: 409 })

    let referredById: string | undefined
    if (data.referralCode) {
      const referrer = await prisma.user.findUnique({ where: { referralCode: data.referralCode } })
      if (referrer) referredById = referrer.id
    }

    let isPhoneVerified = false
    if (data.firebaseToken) {
      const decoded = await verifyFirebaseToken(data.firebaseToken)
      if (decoded?.phone_number && toE164(decoded.phone_number) === data.phone) {
        isPhoneVerified = true
      }
    }

    const hashed = await bcrypt.hash(data.password, 10)
    let referralCode = generateReferralCode()
    for (let attempt = 0; attempt < 5; attempt++) {
      const taken = await prisma.user.findUnique({ where: { referralCode }, select: { id: true } })
      if (!taken) break
      referralCode = generateReferralCode()
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email || null,
        phone: data.phone,
        password: hashed,
        referralCode,
        referredBy: referredById,
        points: WELCOME_BONUS,
        isVerified: isPhoneVerified,
      },
      select: { id: true, name: true, email: true, phone: true, tier: true, points: true, isVerified: true },
    })

    await prisma.transaction.create({
      data: { userId: user.id, type: 'bonus', amount: WELCOME_BONUS, description: 'Welcome bonus' },
    })
    await prisma.notification.create({
      data: { userId: user.id, type: 'welcome', title: `Welcome to Nelliy's! ☕`, message: `You have ${WELCOME_BONUS} welcome points. Start earning more today!` },
    })

    if (referredById) {
      const [updatedReferrer] = await prisma.$transaction([
        prisma.user.update({
          where: { id: referredById },
          data: { points: { increment: REFERRAL_BONUS } },
          select: { points: true, tier: true },
        }),
        prisma.transaction.create({
          data: { userId: referredById, type: 'bonus', amount: REFERRAL_BONUS, description: `Referral bonus — invited ${user.name}` },
        }),
        prisma.notification.create({
          data: { userId: referredById, type: 'referral', title: '🎉 Referral Bonus!', message: `${user.name} joined using your code! You earned ${REFERRAL_BONUS} bonus points.` },
        }),
      ])
      const newReferrerTier = calcTier(updatedReferrer.points)
      if (newReferrerTier !== updatedReferrer.tier) {
        await prisma.user.update({ where: { id: referredById }, data: { tier: newReferrerTier as any } }).catch(() => {})
      }
      notifyReferral(referredById, user.name).catch(() => {})
    }

    // Send welcome SMS + email (non-blocking with error handling)
    sendSMS(user.phone, smsTemplates.welcome(user.name, user.points))
      .then((r) => { if (!r.success) console.error('[sms] Welcome SMS send failed:', r.error) })
      .catch((e) => console.error('[sms] Welcome SMS send error:', e))

    if (user.email) {
      sendWelcomeEmail(user.email, user.name, user.points)
        .then((res) => {
          if (!res?.success) console.warn('[email] Welcome email failed for', user.email)
          else console.log('[email] Welcome email successfully sent to', user.email)
        })
        .catch((e) => console.error('[email] Welcome email threw error:', e))
    }

    return NextResponse.json({ user }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') return NextResponse.json({ error: err.errors[0]?.message || 'Validation error' }, { status: 400 })
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
