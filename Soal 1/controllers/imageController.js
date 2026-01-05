const axios = require('axios');
const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

/**
 * Convert image from URL to WEBP format
 */
const convertToWebp = async (req, res) => {
  try {
    const { url_gambar, persentase_kompresi } = req.body;

    // Validation: Check if url_gambar is provided
    if (!url_gambar || url_gambar.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'url_gambar is required and cannot be empty'
      });
    }

    // Validation: Check if persentase_kompresi is valid
    const compression = persentase_kompresi !== undefined ? persentase_kompresi : 60;
    if (compression < 0 || compression > 100) {
      return res.status(400).json({
        status: 'error',
        message: 'persentase_kompresi must be between 0 and 100'
      });
    }

    // Validation: Check if URL is valid format
    let imageUrl;
    try {
      imageUrl = new URL(url_gambar);
    } catch (error) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid URL format for url_gambar'
      });
    }

    // Create output directory if it doesn't exist
    const outputDir = path.join(__dirname, '../output');
    try {
      await fs.access(outputDir);
    } catch {
      await fs.mkdir(outputDir, { recursive: true });
    }

    // Fetch image from URL
    let imageBuffer;
    try {
      const response = await axios({
        method: 'GET',
        url: imageUrl.href,
        responseType: 'arraybuffer',
        timeout: 30000, // 30 seconds timeout
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      imageBuffer = Buffer.from(response.data, 'binary');
    } catch (error) {
      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        return res.status(400).json({
          status: 'error',
          message: 'Failed to fetch image from URL: Network error or URL not reachable'
        });
      }
      if (error.code === 'ETIMEDOUT') {
        return res.status(400).json({
          status: 'error',
          message: 'Failed to fetch image from URL: Request timeout'
        });
      }
      if (error.response && error.response.status === 404) {
        return res.status(400).json({
          status: 'error',
          message: 'Failed to fetch image from URL: Image not found (404)'
        });
      }
      return res.status(400).json({
        status: 'error',
        message: 'Failed to fetch image from URL: ' + error.message
      });
    }

    // Validate that we received image data
    if (!imageBuffer || imageBuffer.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Failed to fetch image: Empty response from URL'
      });
    }

    // Generate unique filename
    const filename = crypto.randomBytes(16).toString('hex') + '.webp';
    const outputPath = path.join(outputDir, filename);

    // Convert to WEBP with compression
    try {
      await sharp(imageBuffer)
        .webp({ quality: compression })
        .toFile(outputPath);
    } catch (error) {
      return res.status(400).json({
        status: 'error',
        message: 'Failed to convert image to WEBP: Invalid image format or corrupted image data'
      });
    }

    // Get file size
    const stats = await fs.stat(outputPath);
    const fileSize = stats.size;

    // Generate URL for the converted image
    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
    const webpUrl = `${baseUrl}/output/${filename}`;

    // Success response
    return res.status(200).json({
      url_webp: webpUrl,
      ukuran_webp: fileSize.toString(),
      status: 'success',
      message: 'Image converted to WEBP successfully'
    });

  } catch (error) {
    console.error('Unexpected error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error: ' + error.message
    });
  }
};

module.exports = {
  convertToWebp
};

