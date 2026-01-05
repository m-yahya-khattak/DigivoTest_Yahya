# Soal 4: Webhook API for Third-Party Notifications

## Description
REST API for managing webhook registrations and sending notifications to third parties when booking status changes occur. Includes retry mechanism, signature verification, and payload encryption.

## Features

**Webhook Registration**
- Endpoint to register third-party webhook URLs
- Store webhook configurations in database

**Automatic Notifications**
- Sends notifications when booking status changes
- Supports multiple webhook endpoints

**Retry Mechanism**
- Automatic retry on failure (status 400 or 500)
- Up to 3 retry attempts
- 5-minute interval between retries (configurable)
- Exponential backoff strategy

**Signature Verification**
- HMAC SHA-256 signature generation
- Signature included in webhook headers
- Third parties can verify request authenticity

**Payload Encryption**
- AES-256-GCM encryption for webhook payloads
- Secure data transmission

**Delivery Tracking**
- Logs all delivery attempts
- Tracks delivery status and retry attempts
- Delivery history available via API

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Database
```powershell
Get-Content "Soal 4/database/schema.sql" | mysql -u root -p
```

### 3. Generate Keys
```bash
node utils/generateKeys.js
```

### 4. Configure Environment
Create `.env` file:
```env
PORT=3000
WEBHOOK_SECRET_KEY=<generated-secret-key>
ENCRYPTION_KEY=<generated-encryption-key>
MAX_RETRY_ATTEMPTS=3
RETRY_INTERVAL_MINUTES=5
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=digivo_webhooks
DB_PORT=3306
```

### 5. Start Server
```bash
npm start
```

## API Endpoints

### Register Webhook
**POST** `/api/webhooks/register`

**Body:**
```json
{
  "url": "https://example.com/webhook",
  "description": "My webhook endpoint"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Webhook registered successfully",
  "data": {
    "id": 1,
    "url": "https://example.com/webhook",
    "is_active": true,
    "created_at": "2024-12-20T10:00:00.000Z"
  }
}
```

### List Webhooks
**GET** `/api/webhooks/list?activeOnly=true`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [...]
}
```

### Get Delivery History
**GET** `/api/webhooks/deliveries/:webhookId`

### Test Webhook
**POST** `/api/webhooks/test/:webhookId`

**Body:**
```json
{
  "eventType": "booking.confirmed",
  "data": {
    "booking_id": 123,
    "status": "confirmed"
  }
}
```

### Simulate Booking Status Change
**POST** `/api/webhooks/simulate-booking-change`

**Body:**
```json
{
  "eventType": "booking.confirmed",
  "bookingData": {
    "booking_id": 123,
    "user_id": 1,
    "flight_id": 5,
    "status": "confirmed"
  }
}
```

## Webhook Payload Format

When a webhook is sent, the third party receives:

**Headers:**
```
Content-Type: application/json
X-Webhook-Signature: sha256=<hmac-signature>
X-Webhook-Timestamp: 2024-12-20T10:00:00.000Z
```

**Body:**
```json
{
  "payload": "<encrypted-payload-string>"
}
```

**Decryption:**
The third party needs to:
1. Extract signature from `X-Webhook-Signature` header
2. Verify signature using shared secret key
3. Decrypt payload using encryption key
4. Parse decrypted JSON

## Retry Mechanism

- **Triggers:** Status 400 or 500, or network errors
- **Max Attempts:** 3 (configurable)
- **Interval:** 5 minutes (configurable)
- **Backoff:** Exponential (5min, 10min, 20min)
- **Automatic:** Runs every minute via cron job

## Testing

### 1. Register a Webhook
```bash
curl -X POST http://localhost:3000/api/webhooks/register \
  -H "Content-Type: application/json" \
  -d '{"url":"https://webhook.site/your-unique-id","description":"Test webhook"}'
```

### 2. Simulate Booking Change
```bash
curl -X POST http://localhost:3000/api/webhooks/simulate-booking-change \
  -H "Content-Type: application/json" \
  -d '{"eventType":"booking.confirmed","bookingData":{"booking_id":123,"status":"confirmed"}}'
```

### 3. Check Delivery Status
```bash
curl http://localhost:3000/api/webhooks/deliveries/1
```

## Database Schema

- **webhook_registration:** Stores webhook URLs
- **webhook_delivery:** Tracks delivery attempts and status

## Security Features

- HMAC SHA-256 signature verification
- AES-256-GCM payload encryption
- Constant-time signature comparison (prevents timing attacks)
- Secure key derivation (PBKDF2)

