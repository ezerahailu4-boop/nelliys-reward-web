import { NextRequest, NextResponse } from 'next/server'
import { verifyChapaWebhookSignature, verifyChapaTransaction, finalizePaidOrder, isChapaConfigured } from '@/lib/chapa'

export async function POST(req: NextRequest) {
  if (!isChapaConfigured()) {
    return NextResponse.json({ error: 'Chapa is not configured' }, { status: 503 })
  }

  const rawBody = await req.text()
  const sig = req.headers.get('chapa-signature') || req.headers.get('x-chapa-signature')
  if (sig && !verifyChapaWebhookSignature(rawBody, sig)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  let payload: any = {}
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const txRef = payload?.tx_ref || payload?.data?.tx_ref
  if (!txRef || typeof txRef !== 'string') {
    return NextResponse.json({ error: 'Missing tx_ref' }, { status: 400 })
  }

  // Always verify directly with Chapa API before crediting points
  const check = await verifyChapaTransaction(txRef)
  if (!check.verified) {
    return NextResponse.json({ received: true, verified: false })
  }

  await finalizePaidOrder(txRef)
  return NextResponse.json({ received: true, verified: true })
}
