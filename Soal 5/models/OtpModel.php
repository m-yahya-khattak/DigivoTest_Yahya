<?php
/**
 * OTP Model
 * Handles OTP generation, validation, and database operations
 */

require_once __DIR__ . '/../config/database.php';

class OtpModel {
    private $conn;
    private $db;

    public function __construct() {
        $this->db = new Database();
        $this->conn = $this->db->getConnection();
    }

    /**
     * Generate a new OTP code for a user
     * @param string $userId User identifier from header authentication
     * @param int $expirationMinutes OTP expiration time in minutes (default: 5)
     * @return array OTP data
     */
    public function generateOtp($userId, $expirationMinutes = 5) {
        try {
            // Generate 6-digit OTP
            $otpCode = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
            
            // Use MySQL's DATE_ADD to ensure timezone consistency
            // Insert OTP into database
            $stmt = $this->conn->prepare("
                INSERT INTO otp_codes (user_id, otp_code, expires_at, is_used, attempts)
                VALUES (:user_id, :otp_code, DATE_ADD(NOW(), INTERVAL :expiration_minutes MINUTE), FALSE, 0)
            ");
            
            $stmt->execute([
                ':user_id' => $userId,
                ':otp_code' => $otpCode,
                ':expiration_minutes' => $expirationMinutes
            ]);
            
            $otpId = $this->conn->lastInsertId();
            
            // Fetch the created OTP to get actual timestamps from database
            $fetchStmt = $this->conn->prepare("
                SELECT created_at, expires_at 
                FROM otp_codes 
                WHERE id = :id
            ");
            $fetchStmt->execute([':id' => $otpId]);
            $otpData = $fetchStmt->fetch();
            
            return [
                'id' => $otpId,
                'user_id' => $userId,
                'otp_code' => $otpCode,
                'created_at' => $otpData['created_at'],
                'expires_at' => $otpData['expires_at'],
                'is_used' => false
            ];
        } catch (PDOException $e) {
            error_log("OTP Generation Error: " . $e->getMessage());
            throw new Exception("Failed to generate OTP");
        }
    }

    /**
     * Validate OTP code for a user
     * @param string $userId User identifier from header authentication
     * @param string $otpCode OTP code to validate
     * @return array Validation result
     */
    public function validateOtp($userId, $otpCode) {
        try {
            // Find active OTP for this user
            $stmt = $this->conn->prepare("
                SELECT * FROM otp_codes 
                WHERE user_id = :user_id 
                  AND otp_code = :otp_code
                  AND is_used = FALSE
                  AND expires_at > NOW()
                ORDER BY created_at DESC
                LIMIT 1
            ");
            
            $stmt->execute([
                ':user_id' => $userId,
                ':otp_code' => $otpCode
            ]);
            
            $otp = $stmt->fetch();
            
            if (!$otp) {
                // Increment attempts for failed validation (if OTP exists but expired/used)
                $this->incrementAttempts($userId, $otpCode);
                return [
                    'valid' => false,
                    'message' => 'Invalid or expired OTP code'
                ];
            }
            
            // Mark OTP as used
            $updateStmt = $this->conn->prepare("
                UPDATE otp_codes 
                SET is_used = TRUE, used_at = NOW() 
                WHERE id = :id
            ");
            
            $updateStmt->execute([':id' => $otp['id']]);
            
            return [
                'valid' => true,
                'message' => 'OTP validated successfully',
                'otp_id' => $otp['id'],
                'created_at' => $otp['created_at'],
                'expires_at' => $otp['expires_at']
            ];
        } catch (PDOException $e) {
            error_log("OTP Validation Error: " . $e->getMessage());
            throw new Exception("Failed to validate OTP");
        }
    }

    /**
     * Increment validation attempts (for tracking)
     * @param string $userId User identifier
     * @param string $otpCode OTP code
     */
    private function incrementAttempts($userId, $otpCode) {
        try {
            $stmt = $this->conn->prepare("
                UPDATE otp_codes 
                SET attempts = attempts + 1 
                WHERE user_id = :user_id AND otp_code = :otp_code
            ");
            $stmt->execute([
                ':user_id' => $userId,
                ':otp_code' => $otpCode
            ]);
        } catch (PDOException $e) {
            // Silently fail - this is just for tracking
            error_log("Attempt increment error: " . $e->getMessage());
        }
    }

    /**
     * Get active OTPs for a user
     * @param string $userId User identifier
     * @return array List of active OTPs
     */
    public function getActiveOtps($userId) {
        try {
            $stmt = $this->conn->prepare("
                SELECT id, otp_code, created_at, expires_at, is_used, attempts
                FROM otp_codes 
                WHERE user_id = :user_id 
                  AND expires_at > NOW()
                ORDER BY created_at DESC
            ");
            
            $stmt->execute([':user_id' => $userId]);
            return $stmt->fetchAll();
        } catch (PDOException $e) {
            error_log("Get Active OTPs Error: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Clean up expired OTPs (optional maintenance function)
     */
    public function cleanupExpiredOtps() {
        try {
            $stmt = $this->conn->prepare("
                DELETE FROM otp_codes 
                WHERE expires_at < NOW() AND is_used = TRUE
            ");
            $stmt->execute();
            return $stmt->rowCount();
        } catch (PDOException $e) {
            error_log("Cleanup Error: " . $e->getMessage());
            return 0;
        }
    }
}

