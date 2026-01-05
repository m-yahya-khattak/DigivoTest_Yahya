<?php
/**
 * Authentication Middleware
 * Validates user authentication from headers
 */

class AuthMiddleware {
    /**
     * Extract and validate user ID from request headers
     * Supports multiple header formats:
     * - X-User-ID
     * - Authorization: Bearer <user_id>
     * - X-API-Key (maps to user_id via database)
     * 
     * @return string User ID
     * @throws Exception If authentication fails
     */
    public static function getUserId() {
        $headers = getallheaders();
        
        // Method 1: Direct User ID header
        if (isset($headers['X-User-ID'])) {
            return trim($headers['X-User-ID']);
        }
        
        // Method 2: Authorization Bearer token
        if (isset($headers['Authorization'])) {
            $auth = $headers['Authorization'];
            if (preg_match('/Bearer\s+(.+)/i', $auth, $matches)) {
                return trim($matches[1]);
            }
        }
        
        // Method 3: API Key (check database)
        if (isset($headers['X-API-Key'])) {
            $apiKey = trim($headers['X-API-Key']);
            $userId = self::getUserIdFromApiKey($apiKey);
            if ($userId) {
                return $userId;
            }
        }
        
        // Method 4: Check Authorization header without Bearer prefix
        if (isset($headers['Authorization']) && !empty(trim($headers['Authorization']))) {
            return trim($headers['Authorization']);
        }
        
        throw new Exception('User authentication required. Provide X-User-ID or Authorization header.');
    }

    /**
     * Get user ID from API key (if using API key authentication)
     * @param string $apiKey API key
     * @return string|null User ID or null if not found
     */
    private static function getUserIdFromApiKey($apiKey) {
        try {
            require_once __DIR__ . '/../config/database.php';
            $db = new Database();
            $conn = $db->getConnection();
            
            $stmt = $conn->prepare("
                SELECT user_id FROM user_auth 
                WHERE api_key = :api_key AND is_active = TRUE
            ");
            $stmt->execute([':api_key' => $apiKey]);
            $result = $stmt->fetch();
            
            return $result ? $result['user_id'] : null;
        } catch (Exception $e) {
            return null;
        }
    }

    /**
     * Validate user authentication and return user ID
     * @return string User ID
     */
    public static function authenticate() {
        try {
            return self::getUserId();
        } catch (Exception $e) {
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);
            exit;
        }
    }
}

