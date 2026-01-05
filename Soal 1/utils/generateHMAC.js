const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const crypto = require('crypto');

/**
 * Helper script to generate HMAC SHA-512 hash for testing
 * Usage: node utils/generateHMAC.js
 */

const secretKey = process.env.HMAC_SECRET_KEY || 'default-secret-key';

console.log('Using Secret Key:', secretKey ? secretKey.substring(0, 10) + '...' : 'NOT SET (using default)');
console.log('Make sure this matches your .env file!\n');

// Example request body
// const requestBody = {
//   url_gambar: "https://example.com/image.jpg",
//   persentase_kompresi: 60
// };

const requestBody = {
  url_gambar: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4",
  persentase_kompresi: 60
};

const bodyString = JSON.stringify(requestBody);
const hash = crypto.createHmac('sha512', secretKey).update(bodyString).digest('hex');

console.log('Request Body (as JSON string):');
console.log(bodyString);
console.log('\nRequest Body (formatted):');
console.log(JSON.stringify(requestBody, null, 2));
console.log('\nHMAC SHA-512 Hash:');
console.log(hash);
console.log('\nAuthorization Header (copy this exactly):');
console.log(`HMAC ${hash}`);
console.log('\n⚠️  IMPORTANT: Make sure the request body in Postman matches EXACTLY!');
console.log('   (same JSON structure, no extra spaces)');
console.log('\nFull curl command example:');
console.log(`curl -X POST http://localhost:3000/api/convert-to-webp \\`);
console.log(`  -H "Content-Type: application/json" \\`);
console.log(`  -H "Authorization: HMAC ${hash}" \\`);
console.log(`  -d '${bodyString}'`);

