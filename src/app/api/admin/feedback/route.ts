import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import { sendSMS } from '@/lib/sms'
import { sendEmail } from '@/lib/email'
import { sendPushNotification } from '@/lib/firebase'
import { calcTier } from '@/lib/auth'
import { z } from 'zod'

const patchSchema = z.object({
  feedbackId: z.string().min(1),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESPONDED', 'RESOLVED', 'CLOSED']).optional(),
  assignedTo: z.string().max(120).optional().nullable(),
  internalNote: z.string().max(1000).optional().nullable(),
  replyMessage: z.string().trim().min(1).max(1500).optional(),
  responderName: z.string().trim().min(1).max(80).optional().default("Nelliy's Support"),
  notifyChannel: z.enum(['IN_APP', 'SMS', 'EMAIL', 'ALL']).optional().default('IN_APP'),
  goodwillPoints: z.number().int().min(0).max(5000).optional().default(0),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const category = searchParams.get('category')
  const search = searchParams.get('search') || ''

  const where: any = {}
  if (status && status !== 'ALL') where.status = status
  if (category && category !== 'ALL') where.category = category
  if (search.trim()) {
    where.OR = [
      { comment: { contains: search.trim(), mode: 'insensitive' } },
      { assignedTo: { contains: search.trim(), mode: 'insensitive' } },
      { user: { name: { contains: search.trim(), mode: 'insensitive' } } },
      { user: { phone: { contains: search.trim() } } },
    ]
  }

  const [feedbacks, openCount, inProgressCount, respondedCount, resolvedCount] = await Promise.all([
    prisma.feedback.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, tier: true } },
        branch: { select: { id: true, name: true } },
        responses: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.feedback.count({ where: { status: 'OPEN' } }),
    prisma.feedback.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.feedback.count({ where: { status: 'RESPONDED' } }),
    prisma.feedback.count({ where: { status: { in: ['RESOLVED', 'CLOSED'] } } }),
  ])

  return NextResponse.json({
    feedbacks,
    counts: { open: openCount, inProgress: inProgressCount, responded: respondedCount, resolved: resolvedCount },
  })
}

export async function PATCH(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const body = patchSchema.parse(await req.json())
    const existing = await prisma.feedback.findUnique({
      where: { id: body.feedbackId },
      include: { user: { select: { id: true, name: true, phone: true, email: true, fcmToken: true, tier: true } } },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Feedback not found' }, { status: 404 })
    }

    const now = new Date()
    const nextStatus =
      body.status ?? (body.replyMessage && existing.status === 'OPEN' ? 'RESPONDED' : existing.status)

    const updatedFeedback = await prisma.$transaction(async (tx) => {
      if (body.replyMessage) {
        await tx.feedbackResponse.create({
          data: {
            feedbackId: existing.id,
            responderName: body.responderName,
            message: body.replyMessage,
            channel: body.notifyChannel,
          },
        })

        await tx.notification.create({
          data: {
            userId: existing.userId,
            type: 'feedback_reply',
            title: "💬 Response from Nelliy's Team",
            message: body.replyMessage.slice(0, 280),
          },
        })
      }

      if (body.goodwillPoints > 0) {
        const updatedUser = await tx.user.update({
          where: { id: existing.userId },
          data: { points: { increment: body.goodwillPoints } },
          select: { points: true, tier: true },
        })
        await tx.transaction.create({
          data: {
            userId: existing.userId,
            type: 'bonus',
            amount: body.goodwillPoints,
            description: `Goodwill points for feedback follow-up`,
            reference: `feedback:${existing.id}`,
          },
        })
        const newTier = calcTier(updatedUser.points)
        if (newTier !== updatedUser.tier) {
          await tx.user.update({ where: { id: existing.userId }, data: { tier: newTier as any } })
        }
      }

      return tx.feedback.update({
        where: { id: existing.id },
        data: {
          status: nextStatus as any,
          ...(body.assignedTo !== undefined && { assignedTo: body.assignedTo || null }),
          ...(body.internalNote !== undefined && { internalNote: body.internalNote || null }),
          ...(body.replyMessage && { respondedAt: now }),
          ...((nextStatus === 'RESOLVED' || nextStatus === 'CLOSED') && !existing.resolvedAt && { resolvedAt: now }),
        },
        include: {
          user: { select: { id: true, name: true, phone: true, email: true, tier: true } },
          branch: { select: { id: true, name: true } },
          responses: { orderBy: { createdAt: 'asc' } },
        },
      })
    })

    // External follow-up dispatch (non-blocking)
    if (body.replyMessage) {
      if ((body.notifyChannel === 'SMS' || body.notifyChannel === 'ALL') && existing.user.phone) {
        sendSMS(existing.user.phone, `Nelliy's Coffee Follow-Up: ${body.replyMessage}`).catch(() => {})
      }
      if ((body.notifyChannel === 'EMAIL' || body.notifyChannel === 'ALL') && existing.user.email) {
        sendEmail({
          to: existing.user.email,
          name: existing.user.name,
          subject: "Follow-up on your Nelliy's Coffee feedback",
          html: `<p>Hi ${existing.user.name},</p><p>${body.replyMessage}</p><p>— ${body.responderName}</p>`,
        }).catch(() => {})
      }
      if (existing.user.fcmToken) {
        sendPushNotification(existing.user.fcmToken, "💬 Follow-up on your feedback", body.replyMessage, {
          type: 'feedback_reply',
          url: '/feedback',
        }).catch(() => {})
      }
    }

    return NextResponse.json({ feedback: updatedFeedback })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid input' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to update feedback' }, { status: 500 })
  }
}
