<?php
/**
 * Validate OTP Endpoint
 * POST /api/validate_otp.php
 * 
 * Headers:
 * - X-User-ID: <user_id> (required)
 * OR
 * - Authorization: Bearer <user_id>
 * 
 * Body:
 * {
 *   "otp_code": "123456"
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
    
    // Get OTP code from request body
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['otp_code']) || empty($input['otp_code'])) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'OTP code is required'
        ]);
        exit;
    }
    
    $otpCode = trim($input['otp_code']);
    
    // Validate OTP code format (6 digits)
    if (!preg_match('/^\d{6}$/', $otpCode)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'OTP code must be 6 digits'
        ]);
        exit;
    }
    
    // Validate OTP
    $otpModel = new OtpModel();
    $result = $otpModel->validateOtp($userId, $otpCode);
    
    if ($result['valid']) {
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => $result['message'],
            'data' => [
                'otp_id' => $result['otp_id'],
                'validated_at' => date('Y-m-d H:i:s'),
                'created_at' => $result['created_at'],
                'expires_at' => $result['expires_at']
            ]
        ]);
    } else {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => $result['message']
        ]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

