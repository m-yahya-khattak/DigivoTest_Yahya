const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');

// Image to WEBP conversion endpoint
router.post('/convert-to-webp', imageController.convertToWebp);

module.exports = router;

