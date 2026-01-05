require('dotenv').config();
const express = require('express');
const webhookRoutes = require('./routes/webhookRoutes');
const webhookService = require('./services/webhookService');
const db = require('./config/database');
const cron = require('node-cron');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Webhook API is running' });
});

// API routes
app.use('/api/webhooks', webhookRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Start retry processor (runs every minute)
cron.schedule('* * * * *', async () => {
  try {
    await webhookService.processRetries();
  } catch (error) {
    console.error('Error in retry processor:', error.message);
  }
});

// Initialize database connection
async function initialize() {
  try {
    const connected = await db.testConnection();
    if (!connected) {
      console.log('⚠️  Database not connected. Some features may not work.');
    }
  } catch (error) {
    console.log('⚠️  Database connection failed. Webhook registration will not work.');
  }
}

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Webhook API server running on http://localhost:${PORT}`);
  console.log(`📋 Retry processor: Running every minute`);
  await initialize();
});

module.exports = app;

