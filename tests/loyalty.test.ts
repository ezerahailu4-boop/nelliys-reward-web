import assert from 'node:assert/strict'
import test from 'node:test'
import { toE164, isValidE164 } from '../src/lib/phone'
import { calculateOrderTotals } from '../src/lib/orderPricing'
import { rateLimit } from '../src/lib/rateLimit'
import {
  POINTS_PER_ETB,
  POINT_VALUE_ETB,
  GOLD_TOGO_DISCOUNT_PCT,
  TIER_THRESHOLDS,
  TIER_PERKS,
} from '../src/lib/constants'
import { FULL_MENU_ITEMS } from '../src/lib/menuCatalog'
import {
  parseZooryaOrderPayload,
  verifyZooryaSecret,
  signReceiptQrPayload,
} from '../src/lib/zoorya'
import crypto from 'node:crypto'

test('toE164 normalizes Ethiopian local and international phone formats', () => {
  assert.equal(toE164('0912345678'), '+251912345678')
  assert.equal(toE164('912345678'), '+251912345678')
  assert.equal(toE164('251912345678'), '+251912345678')
  assert.equal(toE164('+251 912-345-678'), '+251912345678')
  assert.equal(isValidE164(toE164('0912345678')), true)
  assert.equal(isValidE164('12345'), false)
})

test('calculateOrderTotals applies 10% TO-GO discount only for GOLD and VIP', () => {
  const bronzeTogo = calculateOrderTotals({ subtotal: 300, userTier: 'BRONZE', fulfillmentType: 'TO_GO' })
  assert.equal(bronzeTogo.discountAmount, 0)
  assert.equal(bronzeTogo.totalAmount, 300)
  assert.equal(bronzeTogo.pointsEarned, Math.floor(300 / POINTS_PER_ETB))

  const goldTogo = calculateOrderTotals({ subtotal: 300, userTier: 'GOLD', fulfillmentType: 'TO_GO', bonusPoints: 5 })
  assert.equal(GOLD_TOGO_DISCOUNT_PCT, 10)
  assert.equal(goldTogo.discountAmount, 30)
  assert.equal(goldTogo.discountReason, 'GOLD_TOGO_10_PERCENT')
  assert.equal(goldTogo.totalAmount, 270)
  assert.equal(goldTogo.pointsEarned, Math.floor(270 / POINTS_PER_ETB) + 5)

  const goldDineIn = calculateOrderTotals({ subtotal: 300, userTier: 'GOLD', fulfillmentType: 'DINE_IN' })
  assert.equal(goldDineIn.discountAmount, 0)
  assert.equal(goldDineIn.totalAmount, 300)

  const vipTogo = calculateOrderTotals({ subtotal: 1000, userTier: 'VIP', fulfillmentType: 'TO_GO' })
  assert.equal(vipTogo.discountAmount, 100)
  assert.equal(vipTogo.totalAmount, 900)
})

test('tier thresholds and Gold TO-GO perks align with specification', () => {
  assert.equal(TIER_THRESHOLDS.BRONZE, 0)
  assert.equal(TIER_THRESHOLDS.SILVER, 5001)
  assert.equal(TIER_THRESHOLDS.GOLD, 20001)
  assert.equal(TIER_THRESHOLDS.VIP, 50000)
  assert.equal(POINT_VALUE_ETB, 0.08)
  assert.ok(TIER_PERKS.GOLD.some((p) => p.includes('10% off all TO-GO')))
  assert.ok(TIER_PERKS.VIP.some((p) => p.includes('10% off all TO-GO')))
})

test('full menu catalog items all have valid positive ETB prices and point costs', () => {
  assert.ok(FULL_MENU_ITEMS.length >= 30)
  for (const item of FULL_MENU_ITEMS) {
    assert.ok(item.price > 0, `${item.name} must have positive ETB price`)
    assert.ok(item.rewardPoints > 0, `${item.name} must have positive point cost`)
  }
})

test('rateLimit allows up to limit requests within window and blocks excess', () => {
  const key = `test-rl-${Date.now()}`
  assert.equal(rateLimit(key, 2, 10_000), true)
  assert.equal(rateLimit(key, 2, 10_000), true)
  assert.equal(rateLimit(key, 2, 10_000), false)
})

test('zoorya webhook parser normalizes Odoo snake_case payloads and signs scannable QR', () => {
  const parsed = parseZooryaOrderPayload({
    fs_number: 'FS-00991',
    amount_total: 850,
    customer_phone: '0912345678',
    lines: [{ product_name: 'Healthy Tuna Sandwich', qty: 2 }],
  })
  assert.equal(parsed.receiptNumber, 'FS-00991')
  assert.equal(parsed.amount, 850)
  assert.equal(parsed.customerPhone, '0912345678')
  assert.deepEqual(parsed.items, [{ name: 'Healthy Tuna Sandwich', qty: 2 }])
  assert.equal(parsed.mode, 'auto')

  assert.equal(verifyZooryaSecret('secret-123', 'secret-123'), true)
  assert.equal(verifyZooryaSecret('wrong', 'secret-123'), false)
  assert.equal(verifyZooryaSecret(null, 'secret-123'), false)

  const { qrData, sig, ts } = signReceiptQrPayload({
    receiptNumber: parsed.receiptNumber,
    branchId: 'branch_main',
    amount: parsed.amount,
    items: parsed.items,
    secret: 'test-qr-secret',
    ts: 1700000000000,
  })
  const decoded = JSON.parse(qrData)
  assert.equal(decoded.type, 'receipt')
  assert.equal(decoded.receiptNumber, 'FS-00991')
  assert.equal(decoded.amount, 850)
  assert.equal(decoded.ts, ts)
  const expectedSig = crypto
    .createHmac('sha256', 'test-qr-secret')
    .update('FS-00991:branch_main:850:1700000000000')
    .digest('hex')
  assert.equal(sig, expectedSig)
  assert.equal(decoded.sig, expectedSig)
})
