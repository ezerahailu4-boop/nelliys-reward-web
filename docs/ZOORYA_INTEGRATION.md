# Zoorya POS / Odoo Integration Guide

This endpoint lets **Zoorya POS (ETTA Solutions / Odoo)** connect directly with **Nelliy's Rewards** when a receipt is paid.

## Endpoint & Authentication
- **Production URL:** `https://nelliys-reward-web.vercel.app/api/webhooks/zoorya`
- **Health Check:** `GET /api/webhooks/zoorya`
- **Order Event:** `POST /api/webhooks/zoorya`
- **Auth Header:** `x-zoorya-secret: <ZOORYA_WEBHOOK_SECRET>` (also accepts `Authorization: Bearer <ZOORYA_WEBHOOK_SECRET>`)

Set `ZOORYA_WEBHOOK_SECRET` in Vercel Environment Variables (`openssl rand -hex 32`) and share it only with your Zoorya/Odoo integration.

---

## Flow A — Auto-Credit Points (Customer Phone Known)
When the cashier enters the customer's phone number on Zoorya:

```json
{
  "receiptNumber": "FS-00012345",
  "amount": 900,
  "customerPhone": "0912345678",
  "items": [
    { "name": "Nelliy's Super Burger", "qty": 1 }
  ]
}
```

Response (`200 OK`):
```json
{
  "ok": true,
  "credited": true,
  "receiptNumber": "FS-00012345",
  "amount": 900,
  "multiplier": 1,
  "bonusPoints": 27,
  "pointsEarned": 57,
  "totalPoints": 157,
  "tierUpgraded": null
}
```

Also accepts standard Odoo snake_case fields: `fs_number`, `pos_reference`, `order_ref`, `name`, `amount_total`, `customer_phone`, and `lines` (`[{ "product_name": "...", "qty": 1 }]`).

---

## Flow B — Printable Receipt QR (No Phone Needed at Counter)
If `customerPhone` is omitted (or `mode: "qr_only"` is sent), the endpoint returns a compact, HMAC-signed `qrData` string compatible with Nelliy's Rewards **`/scan`**:

```json
{
  "receiptNumber": "FS-00012346",
  "amount": 500,
  "mode": "qr_only",
  "items": [
    { "name": "Croissant with Avocado", "qty": 1 }
  ]
}
```

Response (`200 OK`):
```json
{
  "ok": true,
  "credited": false,
  "receiptNumber": "FS-00012346",
  "amount": 500,
  "expiresAt": "2027-01-20T07:00:00.000Z",
  "qrData": "{\"type\":\"receipt\",\"receiptNumber\":\"FS-00012346\",...}"
}
```

Render `qrData` as a QR code on the Zoorya thermal receipt template. When the customer scans it on `/scan`, Nelliy's Rewards verifies the HMAC signature, blocks duplicate scans, and awards exact spend-based points + bonus points.

---

## Duplicate & Fraud Protection
- Sending the same `receiptNumber` twice returns `{ "ok": true, "alreadyProcessed": true }` without double-crediting points.
- Printed QR codes expire after **30 days** and can only be redeemed **once** (`ReceiptQrScan.qrToken` is unique).
- Only active registered menu items in `Product` add `bonusPoints` (never `rewardPoints`).
