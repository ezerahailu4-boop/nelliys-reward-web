// Validates required environment variables at runtime startup
// Import this in any server-side entry point

const REQUIRED_IN_PRODUCTION = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'ADMIN_SECRET',
  'RECEIPT_QR_SECRET',
]

const WARN_IF_MISSING = [
  'ADMIN_USERNAME',
  'ADMIN_PASSWORD',
  'CRON_SECRET',
  'POS_PIN',
  'TEXTBEE_API_KEY',
  'TEXTBEE_DEVICE_ID',
  'OCR_SPACE_API_KEY',
  'RESEND_API_KEY',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
]

export function validateEnv() {
  if (process.env.NODE_ENV !== 'production') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return

  const missing = REQUIRED_IN_PRODUCTION.filter(k => !process.env[k])
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }

  const warned = WARN_IF_MISSING.filter(k => !process.env[k])
  if (warned.length > 0) {
    console.warn(`[nelliy] Optional env vars not set (some features disabled): ${warned.join(', ')}`)
  }
}

// Run immediately when imported
validateEnv()
