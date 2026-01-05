const db = require('../config/database');
const httpClient = require('../utils/httpClient');
const { encrypt } = require('../utils/encryption');
const { generateSignature } = require('../utils/signature');

const MAX_RETRY_ATTEMPTS = parseInt(process.env.MAX_RETRY_ATTEMPTS) || 3;
const RETRY_INTERVAL_MINUTES = parseInt(process.env.RETRY_INTERVAL_MINUTES) || 5;
const WEBHOOK_SECRET_KEY = process.env.WEBHOOK_SECRET_KEY || 'default-secret-key';
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-encryption-key-32-chars!!';

/**
 * Register a new webhook URL
 * @param {string} url - Webhook URL
 * @param {string} description - Optional description
 * @returns {Promise<Object>} Registered webhook
 */
async function registerWebhook(url, description = '') {
  try {
    // Validate URL
    try {
      new URL(url);
    } catch {
      throw new Error('Invalid URL format');
    }

    const result = await db.query(
      'INSERT INTO webhook_registration (url, description, is_active) VALUES (?, ?, TRUE)',
      [url, description]
    );

    const webhooks = await db.query(
      'SELECT * FROM webhook_registration WHERE id = ?',
      [result.insertId]
    );

    return webhooks[0];
  } catch (error) {
    console.error('Error registering webhook:', error.message);
    throw error;
  }
}

/**
 * Get all registered webhooks
 * @param {boolean} activeOnly - Only return active webhooks
 * @returns {Promise<Array>} Array of webhooks
 */
async function getAllWebhooks(activeOnly = false) {
  try {
    let sql = 'SELECT * FROM webhook_registration';
    if (activeOnly) {
      sql += ' WHERE is_active = TRUE';
    }
    sql += ' ORDER BY created_at DESC';
    
    return await db.query(sql);
  } catch (error) {
    console.error('Error getting webhooks:', error.message);
    throw error;
  }
}

/**
 * Send webhook notification to a single webhook
 * @param {number} webhookId - Webhook ID
 * @param {string} eventType - Event type (e.g., 'booking.confirmed', 'booking.cancelled')
 * @param {Object} data - Event data
 * @returns {Promise<Object>} Delivery result
 */
async function sendWebhook(webhookId, eventType, data) {
  try {
    // Get webhook details
    const webhooks = await db.query(
      'SELECT * FROM webhook_registration WHERE id = ? AND is_active = TRUE',
      [webhookId]
    );

    if (webhooks.length === 0) {
      throw new Error('Webhook not found or inactive');
    }

    const webhook = webhooks[0];

    // Prepare payload
    const payload = {
      event: eventType,
      timestamp: new Date().toISOString(),
      data: data
    };

    const payloadString = JSON.stringify(payload);

    // Encrypt payload
    const encryptedPayload = encrypt(payloadString, ENCRYPTION_KEY);

    // Generate signature
    const signature = generateSignature(encryptedPayload, WEBHOOK_SECRET_KEY);

    // Create delivery record
    const nextRetryAt = new Date();
    nextRetryAt.setMinutes(nextRetryAt.getMinutes() + RETRY_INTERVAL_MINUTES);

    const deliveryResult = await db.query(
      `INSERT INTO webhook_delivery 
       (webhook_id, event_type, payload, status, attempt_count, max_attempts, next_retry_at)
       VALUES (?, ?, ?, 'pending', 0, ?, ?)`,
      [webhookId, eventType, encryptedPayload, MAX_RETRY_ATTEMPTS, nextRetryAt]
    );

    const deliveryId = deliveryResult.insertId;

    // Send webhook immediately
    return await attemptDelivery(deliveryId, webhook.url, encryptedPayload, signature);

  } catch (error) {
    console.error('Error sending webhook:', error.message);
    throw error;
  }
}

/**
 * Attempt to deliver webhook
 * @param {number} deliveryId - Delivery record ID
 * @param {string} url - Webhook URL
 * @param {string} encryptedPayload - Encrypted payload
 * @param {string} signature - HMAC signature
 * @returns {Promise<Object>} Delivery result
 */
async function attemptDelivery(deliveryId, url, encryptedPayload, signature) {
  try {
    const attemptTime = new Date();

    // Send HTTP POST request using configured httpClient
    const response = await httpClient.post(
      url,
      { payload: encryptedPayload },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': `sha256=${signature}`,
          'X-Webhook-Timestamp': attemptTime.toISOString()
        }
      }
    );

    // Success
    await db.query(
      `UPDATE webhook_delivery 
       SET status = 'success', 
           attempt_count = attempt_count + 1,
           last_attempt_at = ?,
           response_status = ?,
           response_body = ?,
           updated_at = NOW()
       WHERE id = ?`,
      [attemptTime, response.status, JSON.stringify(response.data), deliveryId]
    );

    return {
      success: true,
      status: response.status,
      deliveryId: deliveryId
    };

  } catch (error) {
    const attemptTime = new Date();
    const statusCode = error.response?.status;
    const errorMessage = error.message;

    // Check if we should retry (status 400 or 500)
    const shouldRetry = statusCode === 400 || statusCode === 500 || !statusCode;

    // Get current delivery record
    const deliveries = await db.query(
      'SELECT * FROM webhook_delivery WHERE id = ?',
      [deliveryId]
    );

    if (deliveries.length === 0) {
      throw new Error('Delivery record not found');
    }

    const delivery = deliveries[0];
    const newAttemptCount = delivery.attempt_count + 1;

    if (shouldRetry && newAttemptCount < delivery.max_attempts) {
      // Schedule retry with backoff
      const nextRetryAt = new Date();
      const backoffMinutes = RETRY_INTERVAL_MINUTES * Math.pow(2, newAttemptCount - 1); // Exponential backoff
      nextRetryAt.setMinutes(nextRetryAt.getMinutes() + backoffMinutes);

      await db.query(
        `UPDATE webhook_delivery 
         SET status = 'retrying',
             attempt_count = ?,
             last_attempt_at = ?,
             next_retry_at = ?,
             response_status = ?,
             error_message = ?,
             updated_at = NOW()
         WHERE id = ?`,
        [newAttemptCount, attemptTime, nextRetryAt, statusCode || 0, errorMessage, deliveryId]
      );

      return {
        success: false,
        status: 'retrying',
        attemptCount: newAttemptCount,
        nextRetryAt: nextRetryAt,
        deliveryId: deliveryId
      };
    } else {
      // Max attempts reached or non-retryable error
      await db.query(
        `UPDATE webhook_delivery 
         SET status = 'failed',
             attempt_count = ?,
             last_attempt_at = ?,
             response_status = ?,
             error_message = ?,
             updated_at = NOW()
         WHERE id = ?`,
        [newAttemptCount, attemptTime, statusCode || 0, errorMessage, deliveryId]
      );

      return {
        success: false,
        status: 'failed',
        attemptCount: newAttemptCount,
        deliveryId: deliveryId
      };
    }
  }
}

/**
 * Process pending retries
 * Checks for webhooks that need to be retried
 */
async function processRetries() {
  try {
    const now = new Date();
    
    // Get deliveries that need retry
    const deliveries = await db.query(
      `SELECT d.*, r.url 
       FROM webhook_delivery d
       JOIN webhook_registration r ON d.webhook_id = r.id
       WHERE d.status = 'retrying'
         AND d.next_retry_at <= ?
         AND d.attempt_count < d.max_attempts
         AND r.is_active = TRUE`,
      [now]
    );

    for (const delivery of deliveries) {
      try {
        // Regenerate signature for retry
        const signature = generateSignature(delivery.payload, WEBHOOK_SECRET_KEY);
        
        await attemptDelivery(
          delivery.id,
          delivery.url,
          delivery.payload,
          signature
        );
      } catch (error) {
        console.error(`Error retrying delivery ${delivery.id}:`, error.message);
      }
    }

    return deliveries.length;
  } catch (error) {
    console.error('Error processing retries:', error.message);
    throw error;
  }
}

/**
 * Trigger webhook for booking status change
 * Sends to all active webhooks
 * @param {string} eventType - Event type
 * @param {Object} bookingData - Booking data
 */
async function notifyBookingStatusChange(eventType, bookingData) {
  try {
    const activeWebhooks = await getAllWebhooks(true);
    
    const results = [];
    for (const webhook of activeWebhooks) {
      try {
        const result = await sendWebhook(webhook.id, eventType, bookingData);
        results.push({ webhookId: webhook.id, ...result });
      } catch (error) {
        results.push({ 
          webhookId: webhook.id, 
          success: false, 
          error: error.message 
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Error notifying booking status change:', error.message);
    throw error;
  }
}

module.exports = {
  registerWebhook,
  getAllWebhooks,
  sendWebhook,
  attemptDelivery,
  processRetries,
  notifyBookingStatusChange
};

