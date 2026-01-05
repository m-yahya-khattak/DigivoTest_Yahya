# Soal 1: Microservices REST API with HMAC SHA-512

## Description
REST API microservice for converting images to WEBP format with HMAC SHA-512 authentication.

## Features
- HMAC SHA-512 authentication in request headers
- Image to WEBP conversion with configurable compression
- Comprehensive error handling
- Image fetching from URLs

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env and set your HMAC_SECRET_KEY
```

### 3. Create Directories
```bash
mkdir uploads output
```

### 4. Run Server
```bash
npm start
```

Server will run on `http://localhost:3000`

## API Endpoints

### POST /api/convert-to-webp

**Headers:**
```
Authorization: HMAC <hash>
Content-Type: application/json
```

**Body:**
```json
{
  "url_gambar": "https://example.com/image.jpg",
  "persentase_kompresi": 60
}
```

**Response (Success):**
```json
{
  "url_webp": "http://localhost:3000/output/image.webp",
  "ukuran_webp": "245678",
  "status": "success",
  "message": "Image converted successfully"
}
```

**Response (Error):**
```json
{
  "status": "error",
  "message": "Error description"
}
```

## HMAC SHA-512 Authentication

The `Authorization` header must contain an HMAC SHA-512 hash of the request body.

**How to generate hash:**
```javascript
const crypto = require('crypto');
const body = JSON.stringify(requestBody);
const hash = crypto.createHmac('sha512', SECRET_KEY).update(body).digest('hex');
// Header: Authorization: HMAC <hash>
```

## Error Handling

The API handles:
- Empty image URL
- Invalid image URL
- Failed to fetch image
- Invalid image format
- Invalid compression percentage
- Server errors

## Testing

Use Postman or curl to test the API. Make sure to:
1. Generate HMAC SHA-512 hash of the request body
2. Include it in the Authorization header as `HMAC <hash>`

