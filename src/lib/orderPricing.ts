import { GOLD_TOGO_DISCOUNT_PCT, POINTS_PER_ETB } from './constants'

export type OrderFulfillmentType = 'TO_GO' | 'DINE_IN'

export function calculateOrderTotals({
  subtotal,
  userTier,
  fulfillmentType,
  bonusPoints = 0,
}: {
  subtotal: number
  userTier: string
  fulfillmentType: OrderFulfillmentType
  bonusPoints?: number
}) {
  const safeSubtotal = Math.max(0, Math.round(subtotal * 100) / 100)
  const isGoldOrVip = ['GOLD', 'VIP'].includes(userTier)
  const eligibleForTogoDiscount = fulfillmentType === 'TO_GO' && isGoldOrVip

  const discountAmount = eligibleForTogoDiscount
    ? Math.round(safeSubtotal * (GOLD_TOGO_DISCOUNT_PCT / 100) * 100) / 100
    : 0
  const discountReason = eligibleForTogoDiscount ? 'GOLD_TOGO_10_PERCENT' : null
  const totalAmount = Math.max(0, Math.round((safeSubtotal - discountAmount) * 100) / 100)
  const pointsEarned = Math.floor(totalAmount / POINTS_PER_ETB) + Math.max(0, Math.floor(bonusPoints))

  return {
    subtotal: safeSubtotal,
    discountAmount,
    discountReason,
    totalAmount,
    pointsEarned,
  }
}
