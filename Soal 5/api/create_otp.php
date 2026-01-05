<?php
/**
 * Create OTP Endpoint
 * POST /api/create_otp.php
 * 
 * Headers:
 * - X-User-ID: <user_id> (required)
 * OR
 * - Authorization: Bearer <user_id>
 * 
 * Body (optional):
 * {
 *   "expiration_minutes": 5
 * }
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-ID, Authorization, X-API-Key');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed. Use POST.'
    ]);
    exit;
}

require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../models/OtpModel.php';

try {
    // Authenticate user from header
    $userId = AuthMiddleware::authenticate();
    
    // Get expiration time from request body (default: 5 minutes)
    $input = json_decode(file_get_contents('php://input'), true);
    $expirationMinutes = isset($input['expiration_minutes']) ? (int)$input['expiration_minutes'] : 5;
    
    // Validate expiration time
    if ($expirationMinutes < 1 || $expirationMinutes > 60) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Expiration minutes must be between 1 and 60'
        ]);
        exit;
    }
    
    // Generate OTP
    $otpModel = new OtpModel();
    $otp = $otpModel->generateOtp($userId, $expirationMinutes);
    
    // Return success response
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'OTP generated successfully',
        'data' => [
            'otp_code' => $otp['otp_code'],
            'expires_at' => $otp['expires_at'],
            'expires_in_minutes' => $expirationMinutes
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

