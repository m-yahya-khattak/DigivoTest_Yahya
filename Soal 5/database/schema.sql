-- Database Schema for OTP System
-- Stores OTP codes and user authentication

CREATE DATABASE IF NOT EXISTS digivo_otp;
USE digivo_otp;

-- OTP Table
-- Stores OTP codes with expiration and user association
CREATE TABLE IF NOT EXISTS `otp_codes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` VARCHAR(255) NOT NULL,
  `otp_code` VARCHAR(6) NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `expires_at` DATETIME NOT NULL,
  `is_used` BOOLEAN DEFAULT FALSE,
  `used_at` DATETIME NULL,
  `attempts` INT DEFAULT 0,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_otp_code` (`otp_code`),
  INDEX `idx_expires_at` (`expires_at`),
  INDEX `idx_is_used` (`is_used`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Authentication Table (optional, for tracking)
-- Stores user API keys/tokens for header authentication
CREATE TABLE IF NOT EXISTS `user_auth` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` VARCHAR(255) NOT NULL UNIQUE,
  `api_key` VARCHAR(255) NOT NULL UNIQUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `is_active` BOOLEAN DEFAULT TRUE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_api_key` (`api_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

