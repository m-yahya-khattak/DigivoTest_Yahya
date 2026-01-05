const crypto = require('crypto');

/**
 * Generate a secure random secret key for HMAC SHA-512
 * Usage: node utils/generateSecretKey.js
 */

// Generate a random 64-byte (512-bit) key
const secretKey = crypto.randomBytes(64).toString('hex');

console.log('Generated HMAC Secret Key:');
console.log(secretKey);
console.log('\nAdd this to your .env file:');
console.log(`HMAC_SECRET_KEY=${secretKey}`);
console.log('\nOr copy just the key:');
console.log(secretKey);

