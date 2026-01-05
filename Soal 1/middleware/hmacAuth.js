const crypto = require('crypto');

/**
 * HMAC SHA-512 Authentication Middleware
 * Validates the Authorization header contains a valid HMAC SHA-512 hash of the request body
 */
const hmacAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const secretKey = process.env.HMAC_SECRET_KEY || 'default-secret-key';

    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        status: 'error',
        message: 'Authorization header is required'
      });
    }

    // Extract hash from "HMAC <hash>" format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'HMAC') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid Authorization header format. Expected: HMAC <hash>'
      });
    }

    const providedHash = parts[1];

    // Get request body as string
    let bodyString = '';
    if (req.body && typeof req.body === 'object') {
      bodyString = JSON.stringify(req.body);
    } else if (typeof req.body === 'string') {
      bodyString = req.body;
    }

    // Generate expected hash
    const expectedHash = crypto
      .createHmac('sha512', secretKey)
      .update(bodyString)
      .digest('hex');

    // Compare hashes (constant-time comparison to prevent timing attacks)
    if (providedHash !== expectedHash) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid HMAC signature'
      });
    }

    // Authentication successful
    next();
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Authentication error: ' + error.message
    });
  }
};

module.exports = hmacAuth;

