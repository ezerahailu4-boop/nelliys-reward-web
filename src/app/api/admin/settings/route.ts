import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminToken } from '@/lib/adminAuth'
import {
  POINTS_PER_ETB,
  WELCOME_BONUS,
  BIRTHDAY_BONUS,
  REFERRAL_BONUS,
} from '@/lib/constants'
import { z } from 'zod'

const SETTINGS_KEY = 'admin_config'

const DEFAULT_CONFIG = {
  loyalty: {
    pointsPerBirrSpend: String(POINTS_PER_ETB),
    welcomeBonus: String(WELCOME_BONUS),
    birthdayBonus: String(BIRTHDAY_BONUS),
    referralBonus: String(REFERRAL_BONUS),
    expiryDays: '365',
  },
  notifications: {
    smsOnApproval: true,
    smsOnTierUpgrade: true,
    birthdaySms: true,
    expiryReminder: true,
  },
  branding: {
    businessName: "Nelliy's Coffee",
    tagline: "Addis Ababa's Finest Coffee",
    supportPhone: '+251 976 222 266',
    website: 'https://nelliyrewards.com',
  },
}

const patchSchema = z.object({
  loyalty: z.object({
    pointsPerBirrSpend: z.string().min(1),
    welcomeBonus: z.string().min(1),
    birthdayBonus: z.string().min(1),
    referralBonus: z.string().min(1),
    expiryDays: z.string().min(1),
  }).optional(),
  notifications: z.object({
    smsOnApproval: z.boolean(),
    smsOnTierUpgrade: z.boolean(),
    birthdaySms: z.boolean(),
    expiryReminder: z.boolean(),
  }).optional(),
  branding: z.object({
    businessName: z.string().min(1).max(120),
    tagline: z.string().max(200),
    supportPhone: z.string().max(40),
    website: z.string().max(200),
  }).optional(),
})

export async function GET(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  const record = await prisma.settings.findUnique({ where: { key: SETTINGS_KEY } })
  const value = (record?.value as Record<string, any>) || {}

  return NextResponse.json({
    config: {
      loyalty: { ...DEFAULT_CONFIG.loyalty, ...(value.loyalty || {}) },
      notifications: { ...DEFAULT_CONFIG.notifications, ...(value.notifications || {}) },
      branding: { ...DEFAULT_CONFIG.branding, ...(value.branding || {}) },
    },
  })
}

export async function PATCH(req: NextRequest) {
  const { error } = requireAdminToken(req)
  if (error) return error

  try {
    const incoming = patchSchema.parse(await req.json())
    const existing = await prisma.settings.findUnique({ where: { key: SETTINGS_KEY } })
    const current = (existing?.value as Record<string, any>) || {}

    const merged = {
      loyalty: incoming.loyalty ?? current.loyalty ?? DEFAULT_CONFIG.loyalty,
      notifications: incoming.notifications ?? current.notifications ?? DEFAULT_CONFIG.notifications,
      branding: incoming.branding ?? current.branding ?? DEFAULT_CONFIG.branding,
    }

    await prisma.settings.upsert({
      where: { key: SETTINGS_KEY },
      update: { value: merged },
      create: { key: SETTINGS_KEY, value: merged },
    })

    return NextResponse.json({ config: merged })
  } catch (err: any) {
    if (err?.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message || 'Invalid settings' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  }
}
