-- Sample Queries for Flight Ticket Booking System
-- Use these to test and understand the schema

USE digivo_flight_booking;

-- ============================================
-- USER QUERIES
-- ============================================

-- Get all users
SELECT * FROM user;

-- Get user by email (uses index)
SELECT * FROM user WHERE email = 'john.doe@example.com';

-- Get users with loyalty points > 1000
SELECT id, nama, email, loyalty_points 
FROM user 
WHERE loyalty_points > 1000 
ORDER BY loyalty_points DESC;

-- ============================================
-- FLIGHT QUERIES
-- ============================================

-- Get all flights
SELECT * FROM flight ORDER BY waktu_keberangkatan;

-- Find flights from Jakarta to Bali (uses indexes on asal, tujuan)
SELECT nomor_penerbangan, asal, tujuan, waktu_keberangkatan, harga_tiket
FROM flight
WHERE asal = 'Jakarta' AND tujuan = 'Bali'
ORDER BY waktu_keberangkatan;

-- Find upcoming flights (uses index on waktu_keberangkatan)
SELECT nomor_penerbangan, asal, tujuan, waktu_keberangkatan
FROM flight
WHERE waktu_keberangkatan >= NOW()
  AND status = 'scheduled'
ORDER BY waktu_keberangkatan
LIMIT 10;

-- Get flights by status (uses index on status)
SELECT nomor_penerbangan, asal, tujuan, status
FROM flight
WHERE status = 'scheduled';

-- ============================================
-- BOOKING QUERIES
-- ============================================

-- Get all bookings for a specific user (uses index on user_id)
SELECT 
  b.nomor_booking,
  b.tanggal_pemesanan,
  b.status_pemesanan,
  b.jumlah_kursi,
  b.total_harga,
  f.nomor_penerbangan,
  f.asal,
  f.tujuan,
  f.waktu_keberangkatan
FROM booking b
JOIN flight f ON b.flight_id = f.id
WHERE b.user_id = 1
ORDER BY b.tanggal_pemesanan DESC;

-- Get all bookings for a specific flight (uses index on flight_id)
SELECT 
  b.nomor_booking,
  b.tanggal_pemesanan,
  b.status_pemesanan,
  b.jumlah_kursi,
  u.nama,
  u.email,
  u.nomor_telepon
FROM booking b
JOIN user u ON b.user_id = u.id
WHERE b.flight_id = 1
ORDER BY b.tanggal_pemesanan;

-- Get booking by booking number (uses index on nomor_booking)
SELECT 
  b.*,
  u.nama as user_name,
  u.email,
  f.nomor_penerbangan,
  f.asal,
  f.tujuan
FROM booking b
JOIN user u ON b.user_id = u.id
JOIN flight f ON b.flight_id = f.id
WHERE b.nomor_booking = 'BK-20241215-001';

-- Get bookings by status (uses index on status_pemesanan)
SELECT 
  b.nomor_booking,
  b.tanggal_pemesanan,
  b.status_pemesanan,
  u.nama,
  f.nomor_penerbangan
FROM booking b
JOIN user u ON b.user_id = u.id
JOIN flight f ON b.flight_id = f.id
WHERE b.status_pemesanan = 'pending'
ORDER BY b.tanggal_pemesanan;

-- ============================================
-- COMPLEX QUERIES
-- ============================================

-- Get available seats for a flight
SELECT 
  f.nomor_penerbangan,
  f.kapasitas,
  COALESCE(SUM(b.jumlah_kursi), 0) as seats_booked,
  (f.kapasitas - COALESCE(SUM(b.jumlah_kursi), 0)) as seats_available
FROM flight f
LEFT JOIN booking b ON f.id = b.flight_id AND b.status_pemesanan = 'confirmed'
WHERE f.id = 1
GROUP BY f.id;

-- Get user's total spending and loyalty points
SELECT 
  u.id,
  u.nama,
  u.email,
  u.loyalty_points,
  COUNT(b.id) as total_bookings,
  SUM(b.total_harga) as total_spent
FROM user u
LEFT JOIN booking b ON u.id = b.user_id AND b.status_pemesanan = 'confirmed'
WHERE u.id = 1
GROUP BY u.id;

-- Get most popular flight routes
SELECT 
  asal,
  tujuan,
  COUNT(*) as flight_count,
  SUM(kapasitas) as total_capacity
FROM flight
GROUP BY asal, tujuan
ORDER BY flight_count DESC;

-- Get booking statistics by status
SELECT 
  status_pemesanan,
  COUNT(*) as count,
  SUM(jumlah_kursi) as total_seats,
  SUM(total_harga) as total_revenue
FROM booking
GROUP BY status_pemesanan;

-- ============================================
-- PERFORMANCE TESTING QUERIES
-- ============================================

-- Use EXPLAIN to analyze query performance
EXPLAIN SELECT * FROM flight WHERE asal = 'Jakarta' AND tujuan = 'Bali';

-- Check if indexes are being used
EXPLAIN SELECT * FROM booking WHERE user_id = 1;

-- Analyze join performance
EXPLAIN 
SELECT b.*, u.nama, f.nomor_penerbangan
FROM booking b
JOIN user u ON b.user_id = u.id
JOIN flight f ON b.flight_id = f.id
WHERE b.status_pemesanan = 'confirmed';

