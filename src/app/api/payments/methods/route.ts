import { NextResponse } from 'next/server'
import { isChapaConfigured } from '@/lib/chapa'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    methods: {
      cash: true,
      chapa: isChapaConfigured(),
    },
  })
}
