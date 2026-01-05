const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

// Register webhook endpoint
router.post('/register', webhookController.register);

// Get all webhooks
router.get('/list', webhookController.list);

// Get webhook delivery history
router.get('/deliveries/:webhookId', webhookController.getDeliveries);

// Trigger test webhook
router.post('/test/:webhookId', webhookController.testWebhook);

// Simulate booking status change (for testing)
router.post('/simulate-booking-change', webhookController.simulateBookingChange);

module.exports = router;

