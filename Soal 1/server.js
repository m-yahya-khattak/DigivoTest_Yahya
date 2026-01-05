require('dotenv').config();
const express = require('express');
const path = require('path');
const imageRoutes = require('./routes/imageRoutes');
const hmacAuth = require('./middleware/hmacAuth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from output directory
app.use('/output', express.static(path.join(__dirname, 'output')));

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// API routes with HMAC authentication
app.use('/api', hmacAuth, imageRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`HMAC Secret Key: ${process.env.HMAC_SECRET_KEY ? 'Set' : 'Using default (not recommended for production)'}`);
});

module.exports = app;

