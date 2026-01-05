const crypto = require('crypto');
const { generateEncryptionKey } = require('./encryption');

/**
 * Generate secret keys for webhook system
 * Usage: node utils/generateKeys.js
 */

console.log('='.repeat(50));
console.log('Webhook System - Key Generator');
console.log('='.repeat(50));
console.log('');

// Generate webhook secret key
const webhookSecret = crypto.randomBytes(32).toString('hex');
console.log('1. WEBHOOK_SECRET_KEY (for HMAC signature):');
console.log(webhookSecret);
console.log('');

// Generate encryption key (32 characters)
const encryptionKey = generateEncryptionKey();
console.log('2. ENCRYPTION_KEY (for payload encryption, 32 chars):');
console.log(encryptionKey);
console.log('');

console.log('='.repeat(50));
console.log('Add these to your .env file:');
console.log('='.repeat(50));
console.log(`WEBHOOK_SECRET_KEY=${webhookSecret}`);
console.log(`ENCRYPTION_KEY=${encryptionKey}`);
console.log('');

