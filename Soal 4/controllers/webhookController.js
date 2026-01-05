const webhookService = require('../services/webhookService');

/**
 * Register a new webhook URL
 * POST /api/webhooks/register
 * Body: { url: "...", description: "..." }
 */
async function register(req, res) {
  try {
    const { url, description } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'URL is required and must be a string'
      });
    }

    const webhook = await webhookService.registerWebhook(url, description || '');

    return res.status(201).json({
      success: true,
      message: 'Webhook registered successfully',
      data: webhook
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
}

/**
 * Get all registered webhooks
 * GET /api/webhooks/list
 * Query: ?activeOnly=true
 */
async function list(req, res) {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const webhooks = await webhookService.getAllWebhooks(activeOnly);

    return res.json({
      success: true,
      count: webhooks.length,
      data: webhooks
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

/**
 * Get delivery history for a webhook
 * GET /api/webhooks/deliveries/:webhookId
 */
async function getDeliveries(req, res) {
  try {
    const webhookId = parseInt(req.params.webhookId);
    const db = require('../config/database');

    const deliveries = await db.query(
      'SELECT * FROM webhook_delivery WHERE webhook_id = ? ORDER BY created_at DESC LIMIT 50',
      [webhookId]
    );

    return res.json({
      success: true,
      count: deliveries.length,
      data: deliveries
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

/**
 * Test webhook delivery
 * POST /api/webhooks/test/:webhookId
 * Body: { eventType: "...", data: {...} }
 */
async function testWebhook(req, res) {
  try {
    const webhookId = parseInt(req.params.webhookId);
    const { eventType, data } = req.body;

    if (!eventType) {
      return res.status(400).json({
        success: false,
        message: 'eventType is required'
      });
    }

    const result = await webhookService.sendWebhook(
      webhookId,
      eventType,
      data || {}
    );

    return res.json({
      success: true,
      message: 'Webhook sent',
      data: result
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
}

/**
 * Simulate booking status change
 * POST /api/webhooks/simulate-booking-change
 * Body: { eventType: "booking.confirmed", bookingData: {...} }
 */
async function simulateBookingChange(req, res) {
  try {
    const { eventType, bookingData } = req.body;

    if (!eventType) {
      return res.status(400).json({
        success: false,
        message: 'eventType is required (e.g., booking.confirmed, booking.cancelled)'
      });
    }

    const results = await webhookService.notifyBookingStatusChange(
      eventType,
      bookingData || {}
    );

    return res.json({
      success: true,
      message: 'Notifications sent to all active webhooks',
      results: results
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}

module.exports = {
  register,
  list,
  getDeliveries,
  testWebhook,
  simulateBookingChange
};

