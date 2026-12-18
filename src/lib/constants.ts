// ── Tier thresholds ──────────────────────────────────────────────────────────
export const TIER_THRESHOLDS = {
  BRONZE: 0,
  SILVER: 5001,
  GOLD: 20001,
  VIP: 50000,
} as const

export const TIER_NEXT: Record<string, number> = {
  BRONZE: 5000,
  SILVER: 20000,
  GOLD: 50000,
  VIP: 999999,
}

// Minimum points required to enter each tier
export const TIER_MIN: Record<string, number> = {
  BRONZE: TIER_THRESHOLDS.BRONZE,
  SILVER: TIER_THRESHOLDS.SILVER,
  GOLD: TIER_THRESHOLDS.GOLD,
  VIP: TIER_THRESHOLDS.VIP,
}


export const TIER_MULTIPLIER: Record<string, number> = {
  BRONZE: 1,
  SILVER: 1.25,
  GOLD: 1.5,
  VIP: 2,
}

export const TIER_EMOJI: Record<string, string> = {
  BRONZE: '🥉',
  SILVER: '🥈',
  GOLD: '🥇',
  VIP: '💎',
}

export const TIER_STYLES: Record<string, string> = {
  BRONZE: 'from-amber-700 to-amber-900',
  SILVER: 'from-slate-400 to-slate-600',
  GOLD: 'from-yellow-400 to-amber-600',
  VIP: 'from-purple-500 to-pink-600',
}

export const TIER_BENEFITS: Record<string, string> = {
  BRONZE: 'Earn 1 pt per 30 ETB spent.',
  SILVER: '1.25× points multiplier + early access to offers.',
  GOLD: '1.5× points multiplier + 10% off TO-GO orders + priority service.',
  VIP: '2× points multiplier + 10% off TO-GO orders + exclusive perks & free monthly drink.',
}

export const TIER_PERKS: Record<string, string[]> = {
  BRONZE: ['1x points on every purchase (1 pt / 30 ETB)', 'Birthday bonus points'],
  SILVER: ['1.25x points multiplier', 'Free add-on monthly', 'Birthday bonus points'],
  GOLD: ['10% off all TO-GO orders', '1.5x points multiplier', '2 free add-ons monthly', 'Priority support', 'Birthday bonus points'],
  VIP: ['10% off all TO-GO orders', '2x points multiplier', 'Unlimited free add-ons', 'Exclusive VIP events', 'Dedicated support'],
}

// ── Points & Perks ───────────────────────────────────────────────────────────
export const POINTS_PER_ETB = 30        // 1 point per 30 ETB spent
export const POINT_VALUE_ETB = 0.08     // ~0.08 ETB redemption value per point (1,000 pts ≈ 80 ETB)
export const GOLD_TOGO_DISCOUNT_PCT = 10 // 10% off TO-GO orders for Gold & VIP members
export const WELCOME_BONUS = 100        // Welcome bonus: 100 points
export const REFERRAL_BONUS = 200       // Referral bonus: 200 points
export const BIRTHDAY_BONUS = 150       // Birthday bonus: 150 points
export const REVIEW_BONUS = 100         // Google review bonus: 100 points
// export const QR_SCAN_POINTS = 0      // Store check-in QR scan disabled (points earned via receipt photo upload)
export const QR_SCAN_POINTS = 0

// ── OTP ──────────────────────────────────────────────────────────────────────
export const OTP_EXPIRY_MS = 10 * 60 * 1000   // 10 minutes
export const OTP_LENGTH = 6

// ── Supported languages ──────────────────────────────────────────────────────
export const LANGUAGES = [
  { code: 'en', label: 'English', flag: 'EN' },
  { code: 'am', label: 'አማርኛ', flag: 'አማ' },
  { code: 'or', label: 'Afaan Oromo', flag: 'OR' },
] as const

export type LangCode = typeof LANGUAGES[number]['code']
