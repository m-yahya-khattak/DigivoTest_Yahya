# Soal 5: OTP Generation and Validation API (PHP)

## Description
REST API built with PHP for generating and validating OTP (One-Time Password) codes with expiration, user authentication via headers, and support for multiple users having the same OTP simultaneously.

## Features

**OTP Generation**
- Generate 6-digit OTP codes
- Configurable expiration time (1-60 minutes, default: 5 minutes)
- User-specific OTPs via header authentication

**OTP Validation**
- Validate OTP codes for authenticated users
- Automatic expiration checking
- One-time use (OTP marked as used after validation)
- Attempt tracking

**User Authentication**
- Header-based authentication
- Multiple authentication methods supported:
  - `X-User-ID` header
  - `Authorization: Bearer <user_id>` header
  - `X-API-Key` header (maps to user_id via database)

**Multiple Users, Same OTP**
- Different users can have the same OTP code simultaneously
- OTPs are user-specific and validated per user
- Each user's OTP is tracked independently

**OTP Expiration**
- Automatic expiration checking
- Configurable expiration time per OTP
- Expired OTPs cannot be validated

## Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- PDO extension enabled
- Apache/Nginx with mod_rewrite (or PHP built-in server)

## Setup

### 1. Create Database

```powershell
Get-Content "Soal 5/database/schema.sql" | mysql -u root -pmysql
```

### 2. Configure Environment

Create `.env` file in `Soal 5` directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=mysql
DB_NAME=digivo_otp
DB_PORT=3306
```

### 3. Start PHP Server

**Option A: PHP Built-in Server**
```powershell
cd "Soal 5"
php -S localhost:8000
```

**Option B: Apache/Nginx**
- Configure virtual host pointing to `Soal 5` directory
- Ensure `.htaccess` is enabled (for Apache)

### 4. (Optional) Create Test User

```powershell
php utils/create_test_user.php
```

This generates a user ID and API key for testing.

## API Endpoints

### 1. Create OTP

**POST** `/api/create_otp.php`

**Headers:**
```
X-User-ID: user_123
```
OR
```
Authorization: Bearer user_123
```
OR
```
X-API-Key: your-api-key-here
```

**Body (optional):**
```json
{
  "expiration_minutes": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP generated successfully",
  "data": {
    "otp_code": "123456",
    "expires_at": "2024-12-20 15:05:00",
    "expires_in_minutes": 5
  }
}
```

### 2. Validate OTP

**POST** `/api/validate_otp.php`

**Headers:**
```
X-User-ID: user_123
```

**Body:**
```json
{
  "otp_code": "123456"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "OTP validated successfully",
  "data": {
    "otp_id": 1,
    "validated_at": "2024-12-20 15:03:00",
    "created_at": "2024-12-20 15:00:00",
    "expires_at": "2024-12-20 15:05:00"
  }
}
```

**Response (Failure):**
```json
{
  "success": false,
  "message": "Invalid or expired OTP code"
}
```

### 3. Get Active OTPs (Optional - for testing)

**GET** `/api/get_active_otps.php`

**Headers:**
```
X-User-ID: user_123
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "otp_code": "******",
      "created_at": "2024-12-20 15:00:00",
      "expires_at": "2024-12-20 15:05:00",
      "is_used": false,
      "attempts": 0
    }
  ]
}
```

## Testing with Postman

### Test 1: Create OTP

1. **Method:** `POST`
2. **URL:** `http://localhost:8000/api/create_otp.php`
3. **Headers:**
   - `X-User-ID: user_123`
   - `Content-Type: application/json`
4. **Body (raw JSON):**
   ```json
   {
     "expiration_minutes": 5
   }
   ```

### Test 2: Validate OTP

1. **Method:** `POST`
2. **URL:** `http://localhost:8000/api/validate_otp.php`
3. **Headers:**
   - `X-User-ID: user_123`
   - `Content-Type: application/json`
4. **Body (raw JSON):**
   ```json
   {
     "otp_code": "123456"
   }
   ```
   (Use the OTP code from Test 1)

### Test 3: Multiple Users, Same OTP

1. **Create OTP for User 1:**
   - Header: `X-User-ID: user_1`
   - Get OTP: `123456`

2. **Create OTP for User 2:**
   - Header: `X-User-ID: user_2`
   - Get OTP: `123456` (can be the same!)

3. **Validate for User 1:**
   - Header: `X-User-ID: user_1`
   - OTP: `123456` - Valid

4. **Validate for User 2:**
   - Header: `X-User-ID: user_2`
   - OTP: `123456` - Valid (same code, different user)

## Key Features Explained

### 1. OTP Expiration
- Each OTP has an `expires_at` timestamp
- Validation checks if OTP is expired before validating
- Expired OTPs return "Invalid or expired OTP code"

### 2. Multiple Users, Same OTP
- OTPs are stored with `user_id` association
- Different users can generate the same 6-digit OTP code
- Validation checks both `user_id` AND `otp_code`
- Each user's OTP is independent

### 3. Header Authentication
- User identification via headers (not in request body)
- Supports multiple header formats for flexibility
- Required for all endpoints

### 4. One-Time Use
- OTPs are marked as `is_used = TRUE` after successful validation
- Used OTPs cannot be validated again
- Prevents replay attacks

## Database Schema

### `otp_codes` Table
- `id` - Primary key
- `user_id` - User identifier (from header)
- `otp_code` - 6-digit OTP code
- `created_at` - Creation timestamp
- `expires_at` - Expiration timestamp
- `is_used` - Whether OTP has been used
- `used_at` - When OTP was validated
- `attempts` - Number of validation attempts

### `user_auth` Table (Optional)
- `user_id` - User identifier
- `api_key` - API key for authentication
- `is_active` - Whether user is active

## Error Handling

- **401 Unauthorized:** Missing or invalid user authentication
- **400 Bad Request:** Invalid OTP format, missing OTP code, or expired OTP
- **405 Method Not Allowed:** Wrong HTTP method
- **500 Internal Server Error:** Database or server errors

## Security Considerations

- OTP codes are 6 digits (1,000,000 possible combinations)
- OTPs expire automatically
- One-time use (cannot reuse validated OTP)
- User-specific validation
- Attempt tracking
- Header-based authentication (not in URL or body)

## Notes

- OTP codes are randomly generated (not sequential)
- Same OTP can exist for multiple users simultaneously
- Expired OTPs are not automatically deleted (can be cleaned up with `cleanupExpiredOtps()`)
- Default expiration is 5 minutes (configurable per request)

