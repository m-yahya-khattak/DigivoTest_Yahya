# Setup Instructions - Soal 5

## Prerequisites
- PHP 7.4+ installed
- MySQL installed and running
- PDO extension enabled

## Step 1: Create Database

```powershell
Get-Content "Soal 5/database/schema.sql" | mysql -u root -pmysql
```

Or manually:
```sql
mysql -u root -p
source D:/codilityTest/digivoTest/Soal 5/database/schema.sql
```

## Step 2: Create .env File

Create `.env` file in `Soal 5` directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=mysql
DB_NAME=digivo_otp
DB_PORT=3306
```

## Step 3: Start PHP Server

### Option A: PHP Built-in Server (Recommended for Testing)

```powershell
cd "Soal 5"
php -S localhost:8000
```

Server will run on `http://localhost:8000`

### Option B: Apache/Nginx

1. Configure virtual host pointing to `Soal 5` directory
2. Ensure `.htaccess` is enabled (for Apache)
3. Access via configured domain/port

## Step 4: (Optional) Create Test User

```powershell
php utils/create_test_user.php
```

This will output:
- User ID
- API Key

Use these in your API requests.

## Step 5: Test the API

### Using Postman

**1. Create OTP:**
- Method: `POST`
- URL: `http://localhost:8000/api/create_otp.php`
- Headers:
  - `X-User-ID: user_123`
  - `Content-Type: application/json`
- Body:
  ```json
  {
    "expiration_minutes": 5
  }
  ```

**2. Validate OTP:**
- Method: `POST`
- URL: `http://localhost:8000/api/validate_otp.php`
- Headers:
  - `X-User-ID: user_123`
  - `Content-Type: application/json`
- Body:
  ```json
  {
    "otp_code": "123456"
  }
  ```
  (Use OTP from step 1)

## Verification

### Check Database

```sql
USE digivo_otp;
SELECT * FROM otp_codes ORDER BY created_at DESC LIMIT 10;
SELECT * FROM user_auth;
```

### Test Multiple Users

1. Create OTP for `user_1` → Get code `123456`
2. Create OTP for `user_2` → Get code `123456` (can be same!)
3. Validate `user_1` with `123456` → Success
4. Validate `user_2` with `123456` → Success (same code, different user)

## Troubleshooting

### "Database connection failed"
- Check `.env` file exists and has correct credentials
- Verify MySQL is running
- Check database `digivo_otp` exists

### "User authentication required"
- Make sure you're sending `X-User-ID` header
- Or use `Authorization: Bearer <user_id>` header
- Or use `X-API-Key` header (if using API key auth)

### "Method not allowed"
- Use `POST` for create_otp.php and validate_otp.php
- Use `GET` for get_active_otps.php

### PHP Built-in Server Issues
- Make sure you're in the `Soal 5` directory
- Check port 8000 is not in use
- Try different port: `php -S localhost:8080`

## Next Steps

After setup:
1. Database created
2. Server running
3. OTP generation working
4. OTP validation working
5. Multiple users, same OTP tested

Setup is complete and ready for use.

