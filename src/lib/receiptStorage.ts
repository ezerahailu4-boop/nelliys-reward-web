import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET

export function isCloudStorageConfigured(): boolean {
  return Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET)
}

/**
 * Uploads a JPEG image buffer to Cloudinary using signed REST upload.
 * Returns null if Cloudinary is not configured or if the upload fails.
 */
export async function uploadImageToCloud(
  imageBuffer: Buffer,
  folder: string,
  publicId: string
): Promise<string | null> {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return null
  }

  try {
    const timestamp = Math.floor(Date.now() / 1000)
    const safePublicId = publicId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80)

    // Cloudinary signature: sorted params joined with & + API secret, SHA-1 hex
    const paramsToSign = `folder=${folder}&public_id=${safePublicId}&timestamp=${timestamp}`
    const signature = crypto
      .createHash('sha1')
      .update(`${paramsToSign}${CLOUDINARY_API_SECRET}`)
      .digest('hex')

    const form = new URLSearchParams()
    form.append('file', `data:image/jpeg;base64,${imageBuffer.toString('base64')}`)
    form.append('api_key', CLOUDINARY_API_KEY)
    form.append('timestamp', String(timestamp))
    form.append('folder', folder)
    form.append('public_id', safePublicId)
    form.append('signature', signature)

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      }
    )

    if (!res.ok) {
      console.warn('[CloudStorage] Cloudinary upload failed:', res.status)
      return null
    }

    const data = await res.json()
    return data?.secure_url || null
  } catch (err: any) {
    console.warn('[CloudStorage] Cloudinary upload error:', err?.message)
    return null
  }
}

/**
 * Saves a compressed receipt image to Cloudinary (preferred for serverless),
 * falling back to local public storage or compact base64 Data URI.
 */
export async function saveReceiptImage(imageBuffer: Buffer, receiptNumber: string): Promise<string> {
  const safeReceiptNum = receiptNumber.replace(/[^a-zA-Z0-9_-]/g, '_')
  const uniqueId = `${safeReceiptNum}-${Date.now()}`

  const cloudUrl = await uploadImageToCloud(imageBuffer, 'nelliy/receipts', uniqueId)
  if (cloudUrl) return cloudUrl

  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'receipts')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const fileName = `${uniqueId}.jpg`
    const filePath = path.join(uploadDir, fileName)

    await fs.promises.writeFile(filePath, imageBuffer)
    return `/uploads/receipts/${fileName}`
  } catch (err: any) {
    console.warn('[ReceiptStorage] Filesystem write failed, falling back to base64 data URI:', err?.message)
    return `data:image/jpeg;base64,${imageBuffer.toString('base64')}`
  }
}
