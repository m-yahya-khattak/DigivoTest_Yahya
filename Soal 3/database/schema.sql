-- Database Schema for Flight Ticket Booking System
-- Question 3: Flight Ticket Booking Database Design

CREATE DATABASE IF NOT EXISTS digivo_flight_booking;
USE digivo_flight_booking;

-- User Table
-- Stores information about users including name, email, phone number, and loyalty points
CREATE TABLE IF NOT EXISTS `user` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `nomor_telepon` VARCHAR(20) NOT NULL,
  `loyalty_points` INT DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`),
  INDEX `idx_nomor_telepon` (`nomor_telepon`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Flight Table
-- Stores flight information including flight number, origin, destination, and departure time
CREATE TABLE IF NOT EXISTS `flight` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nomor_penerbangan` VARCHAR(50) NOT NULL UNIQUE,
  `asal` VARCHAR(255) NOT NULL,
  `tujuan` VARCHAR(255) NOT NULL,
  `waktu_keberangkatan` DATETIME NOT NULL,
  `waktu_kedatangan` DATETIME NOT NULL,
  `kapasitas` INT NOT NULL DEFAULT 180,
  `harga_tiket` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('scheduled', 'delayed', 'cancelled', 'completed') DEFAULT 'scheduled',
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_nomor_penerbangan` (`nomor_penerbangan`),
  INDEX `idx_asal` (`asal`),
  INDEX `idx_tujuan` (`tujuan`),
  INDEX `idx_waktu_keberangkatan` (`waktu_keberangkatan`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Booking Table
-- Connects users and flights, stores booking information
CREATE TABLE IF NOT EXISTS `booking` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `flight_id` INT NOT NULL,
  `tanggal_pemesanan` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `status_pemesanan` ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
  `jumlah_kursi` INT NOT NULL DEFAULT 1,
  `total_harga` DECIMAL(10, 2) NOT NULL,
  `nomor_booking` VARCHAR(50) NOT NULL UNIQUE,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`flight_id`) REFERENCES `flight`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_flight_id` (`flight_id`),
  INDEX `idx_tanggal_pemesanan` (`tanggal_pemesanan`),
  INDEX `idx_status_pemesanan` (`status_pemesanan`),
  INDEX `idx_nomor_booking` (`nomor_booking`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Additional Table: Seat Assignment (Optional but recommended)
-- Tracks which specific seats are booked
CREATE TABLE IF NOT EXISTS `seat_assignment` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `booking_id` INT NOT NULL,
  `nomor_kursi` VARCHAR(10) NOT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`booking_id`) REFERENCES `booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY `unique_booking_seat` (`booking_id`, `nomor_kursi`),
  INDEX `idx_booking_id` (`booking_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Data (Optional - for testing)
-- Uncomment to insert sample data

/*
-- Sample Users
INSERT INTO `user` (nama, email, nomor_telepon, loyalty_points) VALUES
('John Doe', 'john.doe@example.com', '081234567890', 500),
('Jane Smith', 'jane.smith@example.com', '081234567891', 1200),
('Bob Johnson', 'bob.johnson@example.com', '081234567892', 0);

-- Sample Flights
INSERT INTO `flight` (nomor_penerbangan, asal, tujuan, waktu_keberangkatan, waktu_kedatangan, kapasitas, harga_tiket) VALUES
('GA-101', 'Jakarta', 'Bali', '2024-12-20 08:00:00', '2024-12-20 10:30:00', 180, 1500000.00),
('GA-102', 'Bali', 'Jakarta', '2024-12-20 14:00:00', '2024-12-20 16:30:00', 180, 1500000.00),
('GA-201', 'Jakarta', 'Surabaya', '2024-12-21 09:00:00', '2024-12-21 10:30:00', 150, 800000.00);

-- Sample Bookings
INSERT INTO `booking` (user_id, flight_id, tanggal_pemesanan, status_pemesanan, jumlah_kursi, total_harga, nomor_booking) VALUES
(1, 1, '2024-12-15 10:00:00', 'confirmed', 2, 3000000.00, 'BK-20241215-001'),
(2, 1, '2024-12-15 11:00:00', 'pending', 1, 1500000.00, 'BK-20241215-002'),
(3, 3, '2024-12-16 09:00:00', 'confirmed', 1, 800000.00, 'BK-20241216-001');
*/

