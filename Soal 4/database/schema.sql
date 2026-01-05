-- Database Schema for Webhook System
-- Stores webhook registrations and delivery status

CREATE DATABASE IF NOT EXISTS digivo_webhooks;
USE digivo_webhooks;

-- Webhook Registration Table
-- Stores third-party webhook URLs and configurations
CREATE TABLE IF NOT EXISTS `webhook_registration` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `url` VARCHAR(500) NOT NULL,
  `description` VARCHAR(255),
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Webhook Delivery Log Table
-- Tracks webhook delivery attempts and status
CREATE TABLE IF NOT EXISTS `webhook_delivery` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `webhook_id` INT NOT NULL,
  `event_type` VARCHAR(100) NOT NULL,
  `payload` TEXT NOT NULL,
  `status` ENUM('pending', 'success', 'failed', 'retrying') DEFAULT 'pending',
  `attempt_count` INT DEFAULT 0,
  `max_attempts` INT DEFAULT 3,
  `next_retry_at` DATETIME,
  `last_attempt_at` DATETIME,
  `response_status` INT,
  `response_body` TEXT,
  `error_message` TEXT,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`webhook_id`) REFERENCES `webhook_registration`(`id`) ON DELETE CASCADE,
  INDEX `idx_webhook_id` (`webhook_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_next_retry_at` (`next_retry_at`),
  INDEX `idx_event_type` (`event_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

