const crypto = require('crypto');

/**
 * Encryption utilities for webhook payloads
 * Uses AES-256-GCM for secure encryption
 */

const algorithm = 'aes-256-gcm';
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const TAG_POSITION = SALT_LENGTH + IV_LENGTH;
const ENCRYPTED_POSITION = TAG_POSITION + TAG_LENGTH;

/**
 * Encrypt data using AES-256-GCM
 * @param {string} text - Data to encrypt
 * @param {string} encryptionKey - Encryption key (32 characters)
 * @returns {string} Encrypted data (hex string)
 */
function encrypt(text, encryptionKey) {
  try {
    // Generate random salt and IV
    const salt = crypto.randomBytes(SALT_LENGTH);
    const iv = crypto.randomBytes(IV_LENGTH);
    
    // Derive key from encryption key and salt
    const key = crypto.pbkdf2Sync(encryptionKey, salt, 100000, 32, 'sha256');
    
    // Create cipher
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    // Encrypt
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Get authentication tag
    const tag = cipher.getAuthTag();
    
    // Combine: salt + iv + tag + encrypted
    return salt.toString('hex') + iv.toString('hex') + tag.toString('hex') + encrypted;
  } catch (error) {
    throw new Error('Encryption failed: ' + error.message);
  }
}

/**
 * Decrypt data using AES-256-GCM
 * @param {string} encryptedData - Encrypted data (hex string)
 * @param {string} encryptionKey - Encryption key (32 characters)
 * @returns {string} Decrypted data
 */
function decrypt(encryptedData, encryptionKey) {
  try {
    // Extract components
    const salt = Buffer.from(encryptedData.substring(0, SALT_LENGTH * 2), 'hex');
    const iv = Buffer.from(encryptedData.substring(SALT_LENGTH * 2, TAG_POSITION * 2), 'hex');
    const tag = Buffer.from(encryptedData.substring(TAG_POSITION * 2, ENCRYPTED_POSITION * 2), 'hex');
    const encrypted = encryptedData.substring(ENCRYPTED_POSITION * 2);
    
    // Derive key
    const key = crypto.pbkdf2Sync(encryptionKey, salt, 100000, 32, 'sha256');
    
    // Create decipher
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    decipher.setAuthTag(tag);
    
    // Decrypt
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    throw new Error('Decryption failed: ' + error.message);
  }
}

/**
 * Generate a secure encryption key (32 characters)
 * @returns {string} Random encryption key
 */
function generateEncryptionKey() {
  return crypto.randomBytes(32).toString('hex').substring(0, 32);
}

module.exports = {
  encrypt,
  decrypt,
  generateEncryptionKey
};

