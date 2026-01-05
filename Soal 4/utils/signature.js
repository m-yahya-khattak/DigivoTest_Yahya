const crypto = require('crypto');

/**
 * Signature verification utilities for webhooks
 * Uses HMAC SHA-256 for signature generation and verification
 */

/**
 * Generate HMAC signature for webhook payload
 * @param {string} payload - JSON string of the payload
 * @param {string} secretKey - Secret key for HMAC
 * @returns {string} HMAC SHA-256 signature (hex)
 */
function generateSignature(payload, secretKey) {
  return crypto
    .createHmac('sha256', secretKey)
    .update(payload)
    .digest('hex');
}

/**
 * Verify webhook signature
 * @param {string} payload - JSON string of the payload
 * @param {string} signature - Signature to verify
 * @param {string} secretKey - Secret key for HMAC
 * @returns {boolean} True if signature is valid
 */
function verifySignature(payload, signature, secretKey) {
  const expectedSignature = generateSignature(payload, secretKey);
  
  // Use constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}

/**
 * Extract signature from header
 * Expected format: "sha256=<signature>"
 * @param {string} signatureHeader - Signature header value
 * @returns {string|null} Signature value or null
 */
function extractSignature(signatureHeader) {
  if (!signatureHeader) {
    return null;
  }
  
  const parts = signatureHeader.split('=');
  if (parts.length === 2 && parts[0] === 'sha256') {
    return parts[1];
  }
  
  return null;
}

module.exports = {
  generateSignature,
  verifySignature,
  extractSignature
};

