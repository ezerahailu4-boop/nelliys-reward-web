import { prisma } from '@/lib/prisma'
import { calcTier } from '@/lib/auth'
import { notifyTierUpgrade } from '@/lib/notifications'

export type ReceiptReviewAction = 'approve' | 'reject'

export async function reviewReceipt({
  receiptId,
  action,
  reason,
  reviewedBy = 'admin',
}: {
  receiptId: string
  action: ReceiptReviewAction
  reason?: string
  reviewedBy?: string
}) {
  const receipt = await prisma.receipt.findUnique({ where: { id: receiptId } })
  if (!receipt) return { status: 404 as const, error: 'Receipt not found' }
  if (!['PENDING', 'FLAGGED'].includes(receipt.status)) {
    return { status: 409 as const, error: `Receipt has already been ${receipt.status.toLowerCase()}` }
  }

  const now = new Date()

  if (action === 'approve') {
    const updatedUser = await prisma.$transaction(async (tx) => {
      const claimed = await tx.receipt.updateMany({
        where: { id: receiptId, status: { in: ['PENDING', 'FLAGGED'] } },
        data: { status: 'APPROVED', reviewedAt: now, reviewedBy },
      })
      if (claimed.count !== 1) return null

      const user = await tx.user.update({
        where: { id: receipt.userId },
        data: {
          points: { increment: receipt.pointsEarned },
          totalSpent: { increment: receipt.amount },
        },
        select: { points: true, tier: true },
      })
      await tx.transaction.create({
        data: {
          userId: receipt.userId,
          type: 'earned',
          amount: receipt.pointsEarned,
          description: 'Receipt approved',
          reference: `receipt:${receiptId}`,
        },
      })
      await tx.notification.create({
        data: {
          userId: receipt.userId,
          type: 'receipt',
          title: '✅ Receipt Approved!',
          message: `Your receipt of ${receipt.amount} ETB has been approved. +${receipt.pointsEarned} points credited to your account!`,
        },
      })
      return user
    })

    if (!updatedUser) return { status: 409 as const, error: 'Receipt has already been reviewed' }
    const newTier = calcTier(updatedUser.points)
    if (newTier !== updatedUser.tier) {
      await prisma.user.update({ where: { id: receipt.userId }, data: { tier: newTier as any } })
      notifyTierUpgrade(receipt.userId).catch((e) => console.error('[notify] tier upgrade failed:', e))
    }
  } else {
    const rejectReasonText = reason ? `: ${reason}` : '. Please upload a clear photo of your original receipt.'
    const rejected = await prisma.$transaction(async (tx) => {
      const claimed = await tx.receipt.updateMany({
        where: { id: receiptId, status: { in: ['PENDING', 'FLAGGED'] } },
        data: { status: 'REJECTED', reviewedAt: now, reviewedBy },
      })
      if (claimed.count !== 1) return false
      await tx.notification.create({
        data: {
          userId: receipt.userId,
          type: 'receipt',
          title: '❌ Receipt Not Approved',
          message: `Your receipt of ${receipt.amount} ETB was rejected${rejectReasonText}`,
        },
      })
      return true
    })
    if (!rejected) return { status: 409 as const, error: 'Receipt has already been reviewed' }
  }

  const updatedReceipt = await prisma.receipt.findUnique({ where: { id: receiptId } })
  return { status: 200 as const, receipt: updatedReceipt }
}
