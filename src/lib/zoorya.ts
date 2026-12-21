import crypto from 'crypto'
import { z } from 'zod'

export const zooryaOrderItemSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  product_name: z.string().trim().min(1).max(200).optional(),
  qty: z.number().int().positive().max(99).optional().default(1),
})

const rawZooryaSchema = z.object({
  // Accept both camelCase and standard Odoo/Zoorya snake_case fields
  receiptNumber: z.string().trim().min(1).max(80).optional(),
  pos_reference: z.string().trim().min(1).max(80).optional(),
  order_ref: z.string().trim().min(1).max(80).optional(),
  fs_number: z.string().trim().min(1).max(80).optional(),
  name: z.string().trim().min(1).max(80).optional(),
  branchId: z.string().trim().min(1).max(120).optional(),
  amount: z.number().finite().positive().max(500000).optional(),
  amount_total: z.number().finite().positive().max(500000).optional(),
  customerPhone: z.string().trim().min(7).max(24).optional().nullable(),
  customer_phone: z.string().trim().min(7).max(24).optional().nullable(),
  items: z.array(zooryaOrderItemSchema).max(100).optional(),
  lines: z.array(zooryaOrderItemSchema).max(100).optional(),
  fulfillmentType: z.enum(['TO_GO', 'DINE_IN']).optional(),
  mode: z.enum(['auto', 'qr_only']).optional().default('auto'),
})

export interface NormalizedZooryaOrder {
  receiptNumber: string
  branchId?: string
  amount: number
  customerPhone?: string
  items: { name: string; qty: number }[]
  fulfillmentType?: 'TO_GO' | 'DINE_IN'
  mode: 'auto' | 'qr_only'
}

export function parseZooryaOrderPayload(raw: unknown): NormalizedZooryaOrder {
  const data = rawZooryaSchema.parse(raw)

  const receiptNumber =
    data.receiptNumber ||
    data.fs_number ||
    data.pos_reference ||
    data.order_ref ||
    data.name

  if (!receiptNumber) {
    throw new Error('Missing receiptNumber (or fs_number / pos_reference / order_ref)')
  }

  const amount = data.amount ?? data.amount_total
  if (!amount || amount <= 0) {
    throw new Error('Missing positive amount (or amount_total)')
  }

  const rawItems = data.items || data.lines || []
  const items = rawItems
    .map((item) => ({
      name: (item.name || item.product_name || '').trim(),
      qty: item.qty || 1,
    }))
    .filter((item) => item.name.length > 0)

  const customerPhone = (data.customerPhone || data.customer_phone || '').trim() || undefined

  return {
    receiptNumber,
    branchId: data.branchId,
    amount,
    customerPhone,
    items,
    fulfillmentType: data.fulfillmentType,
    mode: data.mode,
  }
}

export function verifyZooryaSecret(provided: string | null | undefined, expected: string | null | undefined): boolean {
  if (!provided || !expected) return false
  const a = Buffer.from(provided.trim())
  const b = Buffer.from(expected.trim())
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function signReceiptQrPayload({
  receiptNumber,
  branchId,
  amount,
  items = [],
  secret,
  ts = Date.now(),
}: {
  receiptNumber: string
  branchId: string
  amount: number
  items?: { name: string; qty: number }[]
  secret: string
  ts?: number
}) {
  const payload = `${receiptNumber}:${branchId}:${amount}:${ts}`
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  const compactItems = items.map(({ name, qty }) => ({ name, qty }))
  const qrData = JSON.stringify({
    type: 'receipt',
    receiptNumber,
    branchId,
    amount,
    items: compactItems,
    ts,
    sig,
  })
  return { qrData, sig, ts }
}
