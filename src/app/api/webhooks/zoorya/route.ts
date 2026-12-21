import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calcPoints, calcTier } from '@/lib/auth'
import { toE164, isValidE164 } from '@/lib/phone'
import { TIER_MULTIPLIER } from '@/lib/constants'
import { rateLimit } from '@/lib/rateLimit'
import { sendSMS, smsTemplates } from '@/lib/sms'
import { sendPointsEarnedEmail } from '@/lib/email'
import { notifyTierUpgrade } from '@/lib/notifications'
import {
  parseZooryaOrderPayload,
  verifyZooryaSecret,
  signReceiptQrPayload,
} from '@/lib/zoorya'

function getZooryaSecret(): string | null {
  return process.env.ZOORYA_WEBHOOK_SECRET || null
}

function getQrSecret(): string | null {
  const secret = process.env.RECEIPT_QR_SECRET
  if (!secret && process.env.NODE_ENV === 'production') return null
  return secret || 'dev-only-secret-do-not-use-in-prod'
}

function extractSecret(req: NextRequest): string | null {
  const headerSecret = req.headers.get('x-zoorya-secret')
  if (headerSecret) return headerSecret
  const auth = req.headers.get('authorization')
  if (auth && auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim()
  return null
}

async function getActiveCampaignMultiplier(userTier: string): Promise<number> {
  const now = new Date()
  const campaigns = await prisma.campaign.findMany({
    where: {
      isActive: true,
      type: 'multiplier',
      startDate: { lte: now },
      endDate: { gte: now },
      OR: [{ targetTier: null }, { targetTier: userTier }],
    },
    orderBy: { multiplier: 'desc' },
    take: 1,
  })
  return campaigns[0]?.multiplier ?? 1
}

export async function GET(req: NextRequest) {
  const expected = getZooryaSecret()
  if (!expected) {
    return NextResponse.json(
      { ok: false, error: 'ZOORYA_WEBHOOK_SECRET is not configured' },
      { status: 503 }
    )
  }
  if (!verifyZooryaSecret(extractSecret(req), expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return NextResponse.json({
    ok: true,
    integration: 'zoorya-odoo',
    modes: ['auto', 'qr_only'],
    header: 'x-zoorya-secret (or Authorization: Bearer <secret>)',
  })
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(`zoorya:${ip}`, 120, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const expectedSecret = getZooryaSecret()
  if (!expectedSecret) {
    return NextResponse.json(
      { error: 'ZOORYA_WEBHOOK_SECRET is not configured' },
      { status: 503 }
    )
  }
  if (!verifyZooryaSecret(extractSecret(req), expectedSecret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  let order
  try {
    order = parseZooryaOrderPayload(body)
  } catch (err: any) {
    const msg = err?.name === 'ZodError' ? err.errors?.[0]?.message || 'Invalid payload' : err?.message || 'Invalid payload'
    return NextResponse.json({ error: msg }, { status: 400 })
  }

  try {
    // Resolve branch (explicit branchId, or default to first active branch)
    const branch = order.branchId
      ? await prisma.branch.findUnique({ where: { id: order.branchId } })
      : await prisma.branch.findFirst({ where: { isActive: true }, orderBy: { createdAt: 'asc' } })

    if (!branch) {
      return NextResponse.json({ error: 'Branch not found' }, { status: 404 })
    }

    const reference = `zoorya:${order.receiptNumber}`

    // Idempotency check: prevent duplicate crediting or re-issuing QR for already-processed receipts
    const [existingTx, existingScan] = await Promise.all([
      prisma.transaction.findFirst({ where: { reference }, select: { id: true, amount: true } }),
      prisma.receiptQrScan.findFirst({ where: { receiptNumber: order.receiptNumber, branchId: branch.id }, select: { id: true, pointsEarned: true } }),
    ])
    if (existingTx || existingScan) {
      return NextResponse.json({
        ok: true,
        alreadyProcessed: true,
        receiptNumber: order.receiptNumber,
        pointsEarned: existingTx?.amount ?? existingScan?.pointsEarned ?? 0,
      })
    }

    // Flow A: Direct member credit when customer phone matches an active member (and mode !== 'qr_only')
    let matchedUser: { id: string; tier: string; name: string; phone: string; email: string | null } | null = null
    if (order.mode !== 'qr_only' && order.customerPhone) {
      const normalizedPhone = toE164(order.customerPhone)
      if (isValidE164(normalizedPhone)) {
        matchedUser = await prisma.user.findUnique({
          where: { phone: normalizedPhone },
          select: { id: true, tier: true, name: true, phone: true, email: true },
        })
      }
    }

    if (matchedUser) {
      const tierMultiplier = TIER_MULTIPLIER[matchedUser.tier || 'BRONZE']
      const campaignMultiplier = await getActiveCampaignMultiplier(matchedUser.tier || 'BRONZE')
      const multiplier = Math.max(tierMultiplier, campaignMultiplier)

      let bonusPoints = 0
      if (order.items.length > 0) {
        const itemNames = Array.from(new Set(order.items.map((i) => i.name)))
        const menuProducts = await prisma.product.findMany({
          where: { name: { in: itemNames }, isAvailable: true },
          select: { name: true, bonusPoints: true },
        })
        const bonusMap = Object.fromEntries(
          menuProducts.map((p) => [p.name, Math.max(0, p.bonusPoints || 0)])
        )
        for (const item of order.items) {
          bonusPoints += (bonusMap[item.name] || 0) * item.qty
        }
      }

      const basePoints = Math.floor(calcPoints(order.amount) * multiplier)
      const pointsEarned = basePoints + bonusPoints

      const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
          where: { id: matchedUser.id },
          data: {
            points: { increment: pointsEarned },
            totalSpent: { increment: order.amount },
          },
          select: { points: true, tier: true, phone: true, email: true },
        }),
        prisma.transaction.create({
          data: {
            userId: matchedUser.id,
            type: 'earned',
            amount: pointsEarned,
            description: `Zoorya POS receipt ${order.receiptNumber} (${order.amount} ETB)`,
            reference,
          },
        }),
        prisma.notification.create({
          data: {
            userId: matchedUser.id,
            type: 'points',
            title: 'Points Earned!',
            message: `+${pointsEarned} pts from your purchase at ${branch.name}`,
          },
        }),
      ])

      const newTier = calcTier(updatedUser.points)
      const tierUpgraded = newTier !== updatedUser.tier ? newTier : null
      if (tierUpgraded) {
        await prisma.user.update({ where: { id: matchedUser.id }, data: { tier: newTier as any } })
        notifyTierUpgrade(matchedUser.id).catch(() => {})
      } else {
        sendSMS(updatedUser.phone, smsTemplates.pointsEarned(pointsEarned, updatedUser.points)).catch(() => {})
        if (updatedUser.email) {
          sendPointsEarnedEmail(updatedUser.email, pointsEarned, updatedUser.points, branch.name).catch(() => {})
        }
      }

      return NextResponse.json({
        ok: true,
        credited: true,
        receiptNumber: order.receiptNumber,
        branch: branch.name,
        customerName: matchedUser.name,
        amount: order.amount,
        multiplier,
        bonusPoints,
        pointsEarned,
        totalPoints: updatedUser.points,
        tierUpgraded,
      })
    }

    // Flow B: Return a signed Receipt QR string for Zoorya's receipt printer template
    const qrSecret = getQrSecret()
    if (!qrSecret) {
      return NextResponse.json({ error: 'RECEIPT_QR_SECRET is not configured' }, { status: 500 })
    }

    const { qrData, ts } = signReceiptQrPayload({
      receiptNumber: order.receiptNumber,
      branchId: branch.id,
      amount: order.amount,
      items: order.items,
      secret: qrSecret,
    })

    return NextResponse.json({
      ok: true,
      credited: false,
      receiptNumber: order.receiptNumber,
      branchId: branch.id,
      branch: branch.name,
      amount: order.amount,
      expiresAt: new Date(ts + 30 * 24 * 60 * 60 * 1000).toISOString(),
      qrData,
    })
  } catch (err: any) {
    if (err?.code === 'P2002') {
      return NextResponse.json({ ok: true, alreadyProcessed: true, receiptNumber: order.receiptNumber })
    }
    console.error('[ZooryaWebhook] Error:', err?.message)
    return NextResponse.json({ error: 'Failed to process Zoorya order' }, { status: 500 })
  }
}
