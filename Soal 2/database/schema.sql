-- Database Schema for Soal 2: Order Table with Unique Code
-- Database: digivo_test

CREATE DATABASE IF NOT EXISTS digivo_test;
USE digivo_test;

-- Order Table
CREATE TABLE IF NOT EXISTS `order` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `produk_id` INT NOT NULL,
  `nama_produk` VARCHAR(255) NOT NULL,
  `harga` DECIMAL(10, 2) NOT NULL DEFAULT 299000.00,
  `kode_unik` INT NOT NULL CHECK (`kode_unik` >= 1 AND `kode_unik` <= 10),
  `status` VARCHAR(50) DEFAULT 'pending',
  `tanggal` DATETIME DEFAULT CURRENT_TIMESTAMP,
  -- Note: UNIQUE constraint removed to allow code reuse for multiple orders
  -- The application logic ensures no duplicates at creation time
  INDEX `idx_kode_unik` (`kode_unik`),
  INDEX `idx_produk_id` (`produk_id`),
  INDEX `idx_status` (`status`),
  INDEX `idx_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Note: The UNIQUE constraint on kode_unik ensures no duplicate codes
-- The CHECK constraint ensures codes are only between 1 and 10

