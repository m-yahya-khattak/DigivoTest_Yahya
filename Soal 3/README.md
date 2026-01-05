# Soal 3: Flight Ticket Booking Database Schema

## Description
Database schema design for an airplane ticket booking system. Includes user information, flight data, and booking management with loyalty points.

## Database Schema Overview

### Tables

1. **User** - User information
   - id, nama, email, nomor_telepon
   - loyalty_points (bonus requirement)
   - Timestamps

2. **Flight** - Flight information
   - id, nomor_penerbangan, asal, tujuan
   - waktu_keberangkatan, waktu_kedatangan
   - kapasitas, harga_tiket, status

3. **Booking** - Booking information (connects User and Flight)
   - id, user_id, flight_id
   - tanggal_pemesanan, status_pemesanan
   - jumlah_kursi, total_harga, nomor_booking

4. **Seat Assignment** (Optional) - Specific seat assignments
   - id, booking_id, nomor_kursi

## Requirements Met

**User Table:**
- nama (name)
- email
- nomor_telepon (phone number)
- loyalty_points (bonus)

**Flight Table:**
- nomor_penerbangan (flight number)
- asal (origin)
- tujuan (destination)
- waktu_keberangkatan (departure time)

**Booking Table:**
- Connects user and flight (foreign keys)
- tanggal_pemesanan (booking date)
- status_pemesanan (booking status)
- jumlah_kursi (number of seats)

**Query Efficiency:**
- Proper indexes on frequently queried columns
- Foreign keys for data integrity
- Composite indexes where needed

## Setup

### 1. Create Database

```bash
mysql -u root -p < database/schema.sql
```

Or in PowerShell:
```powershell
Get-Content "Soal 3/database/schema.sql" | mysql -u root -p
```

### 2. Verify Schema

```sql
USE digivo_flight_booking;
SHOW TABLES;
DESCRIBE user;
DESCRIBE flight;
DESCRIBE booking;
```

## Schema Design Decisions

### Indexes for Query Efficiency

**User Table:**
- `idx_email` - Fast user lookup by email (login, search)
- `idx_nomor_telepon` - Fast lookup by phone number

**Flight Table:**
- `idx_nomor_penerbangan` - Fast flight lookup by flight number
- `idx_asal` - Fast search for flights from origin
- `idx_tujuan` - Fast search for flights to destination
- `idx_waktu_keberangkatan` - Fast sorting/filtering by departure time
- `idx_status` - Fast filtering by flight status

**Booking Table:**
- `idx_user_id` - Fast lookup of user's bookings
- `idx_flight_id` - Fast lookup of flight's bookings
- `idx_tanggal_pemesanan` - Fast sorting by booking date
- `idx_status_pemesanan` - Fast filtering by booking status
- `idx_nomor_booking` - Fast lookup by booking number

### Foreign Keys

- `booking.user_id` → `user.id` (CASCADE DELETE - if user deleted, bookings deleted)
- `booking.flight_id` → `flight.id` (RESTRICT DELETE - prevent deletion of flights with bookings)

### Data Types

- `DECIMAL(10, 2)` for prices (accurate currency)
- `DATETIME` for timestamps (timezone-aware)
- `ENUM` for status fields (data integrity)
- `VARCHAR` with appropriate lengths

## Sample Queries

### Get all bookings for a user
```sql
SELECT b.*, f.nomor_penerbangan, f.asal, f.tujuan, f.waktu_keberangkatan
FROM booking b
JOIN flight f ON b.flight_id = f.id
WHERE b.user_id = 1
ORDER BY b.tanggal_pemesanan DESC;
```

### Get all bookings for a flight
```sql
SELECT b.*, u.nama, u.email, u.nomor_telepon
FROM booking b
JOIN user u ON b.user_id = u.id
WHERE b.flight_id = 1
ORDER BY b.tanggal_pemesanan;
```

### Get available flights from origin to destination
```sql
SELECT f.*, 
       (f.kapasitas - COALESCE(SUM(b.jumlah_kursi), 0)) as seats_available
FROM flight f
LEFT JOIN booking b ON f.id = b.flight_id AND b.status_pemesanan = 'confirmed'
WHERE f.asal = 'Jakarta' 
  AND f.tujuan = 'Bali'
  AND f.waktu_keberangkatan >= NOW()
  AND f.status = 'scheduled'
GROUP BY f.id
HAVING seats_available > 0
ORDER BY f.waktu_keberangkatan;
```

### Get user loyalty points
```sql
SELECT id, nama, email, loyalty_points
FROM user
WHERE id = 1;
```

## ER Diagram Concept

```
User (1) ────────< (Many) Booking (Many) >─────── (1) Flight
   │                                                  │
   │                                                  │
   └── loyalty_points                                 └── nomor_penerbangan
                                                           asal, tujuan
                                                           waktu_keberangkatan
```

## Notes

- All tables use `utf8mb4` charset for full Unicode support
- Timestamps use `DATETIME` for timezone flexibility
- Foreign keys ensure referential integrity
- Indexes optimize common query patterns
- ENUM types ensure data consistency for status fields

