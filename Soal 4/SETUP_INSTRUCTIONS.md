# Setup Instructions - Soal 4

## Prerequisites
- Node.js installed
- MySQL installed and running
- Database access

## Step 1: Install Dependencies

```powershell
cd "Soal 4"
npm install
```

**Note:** The `crypto` package is built into Node.js, so you don't need to install it separately.

## Step 2: Create Database

```powershell
Get-Content "Soal 4/database/schema.sql" | mysql -u root -p
```

Or manually:
```sql
mysql -u root -p
source D:/codilityTest/digivoTest/Soal 4/database/schema.sql
```

## Step 3: Generate Secret Keys

```powershell
node utils/generateKeys.js
```

This will output:
- `WEBHOOK_SECRET_KEY` - For HMAC signature generation
- `ENCRYPTION_KEY` - For payload encryption (32 characters)

**Copy both keys!**

## Step 4: Create .env File

Create `.env` file in `Soal 4` directory:

```env
PORT=3000
WEBHOOK_SECRET_KEY=<paste-generated-webhook-secret>
ENCRYPTION_KEY=<paste-generated-encryption-key>
MAX_RETRY_ATTEMPTS=3
RETRY_INTERVAL_MINUTES=5
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=digivo_webhooks
DB_PORT=3306
```

## Step 5: Start Server

```powershell
npm start
```

Server will start on `http://localhost:3000`

You should see:
```
Webhook API server running on http://localhost:3000
Retry processor: Running every minute
Database connected successfully.
```

## Step 6: Test the API

### Register a Webhook

Use a webhook testing service like [webhook.site](https://webhook.site) to get a test URL:

```powershell
# Get your unique URL from webhook.site, then:
curl -X POST http://localhost:3000/api/webhooks/register `
  -H "Content-Type: application/json" `
  -d '{\"url\":\"https://webhook.site/your-unique-id\",\"description\":\"Test webhook\"}'
```

### Simulate Booking Status Change

```powershell
curl -X POST http://localhost:3000/api/webhooks/simulate-booking-change `
  -H "Content-Type: application/json" `
  -d '{\"eventType\":\"booking.confirmed\",\"bookingData\":{\"booking_id\":123,\"status\":\"confirmed\"}}'
```

Check your webhook.site URL - you should receive the notification!

## Testing Retry Mechanism

To test retry mechanism, you can:

1. Register a webhook that returns 500 error
2. Use a service that simulates failures
3. Or modify the webhook service temporarily to test

The retry processor runs every minute and will automatically retry failed deliveries.

## Verification

### Check Registered Webhooks
```powershell
curl http://localhost:3000/api/webhooks/list
```

### Check Delivery History
```powershell
curl http://localhost:3000/api/webhooks/deliveries/1
```

### Check Database
```sql
USE digivo_webhooks;
SELECT * FROM webhook_registration;
SELECT * FROM webhook_delivery ORDER BY created_at DESC;
```

## Troubleshooting

### Database Connection Failed
- Check `.env` file has correct MySQL credentials
- Make sure database `digivo_webhooks` exists
- Verify MySQL service is running

### Webhook Not Received
- Check webhook URL is accessible
- Check delivery history: `GET /api/webhooks/deliveries/:id`
- Verify webhook is active in database

### Retry Not Working
- Check cron job is running (should see "Processing X webhook retries..." in logs)
- Verify `next_retry_at` is in the past
- Check delivery status in database

## Next Steps

After setup:
1. Database created
2. Server running
3. Webhook registration working
4. Notifications sending
5. Retry mechanism active

Setup is complete and ready for integration with booking system.

