const axios = require('axios');

/**
 * HTTP Client Configuration
 * Reusable axios instance with default configuration for webhook delivery
 */

const httpClient = axios.create({
  timeout: 10000, // 10 seconds timeout
  maxRedirects: 5,
  validateStatus: function (status) {
    // Don't throw error for 4xx/5xx, handle in catch block
    return status >= 200 && status < 600;
  },
  headers: {
    'User-Agent': 'Digivo-Webhook-Client/1.0'
  }
});

// Request interceptor (optional - for logging)
httpClient.interceptors.request.use(
  (config) => {
    // Can add logging here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor (optional - for logging)
httpClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Error handling is done in webhookService, just pass through
    return Promise.reject(error);
  }
);

module.exports = httpClient;

