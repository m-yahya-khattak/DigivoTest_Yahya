# Entity Relationship Diagram - Flight Ticket Booking System

## Text-Based ER Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         USER                                 │
├─────────────────────────────────────────────────────────────┤
│ PK  id (INT, AUTO_INCREMENT)                                │
│     nama (VARCHAR(255), NOT NULL)                            │
│     email (VARCHAR(255), NOT NULL, UNIQUE)                   │
│     nomor_telepon (VARCHAR(20), NOT NULL)                    │
│     loyalty_points (INT, DEFAULT 0) ⭐ BONUS                │
│     created_at (DATETIME)                                    │
│     updated_at (DATETIME)                                    │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ 1
                            │
                            │
                            │ Many
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                        BOOKING                               │
├─────────────────────────────────────────────────────────────┤
│ PK  id (INT, AUTO_INCREMENT)                                │
│ FK  user_id (INT, NOT NULL) ────────┐                       │
│ FK  flight_id (INT, NOT NULL) ──────┼───┐                   │
│     tanggal_pemesanan (DATETIME)    │   │                   │
│     status_pemesanan (ENUM)         │   │                   │
│     jumlah_kursi (INT, NOT NULL)    │   │                   │
│     total_harga (DECIMAL(10,2))     │   │                   │
│     nomor_booking (VARCHAR(50), UNIQUE)                      │
│     created_at (DATETIME)           │   │                   │
│     updated_at (DATETIME)           │   │                   │
└─────────────────────────────────────┼───┼───────────────────┘
                            │         │   │
                            │         │   │
                            │         │   │ Many
                            │         │   │
                            │         │   │
                            │         │   ▼
                            │         │
                            │         │
                            │         │ 1
                            │         │
                            │         │
                            │         ▼
                            │  ┌──────────────────────────────────────┐
                            │  │            FLIGHT                    │
                            │  ├──────────────────────────────────────┤
                            │  │ PK  id (INT, AUTO_INCREMENT)         │
                            │  │     nomor_penerbangan (VARCHAR(50),   │
                            │  │                  UNIQUE)              │
                            │  │     asal (VARCHAR(255), NOT NULL)     │
                            │  │     tujuan (VARCHAR(255), NOT NULL)  │
                            │  │     waktu_keberangkatan (DATETIME)    │
                            │  │     waktu_kedatangan (DATETIME)      │
                            │  │     kapasitas (INT)                   │
                            │  │     harga_tiket (DECIMAL(10,2))       │
                            │  │     status (ENUM)                     │
                            │  │     created_at (DATETIME)             │
                            │  │     updated_at (DATETIME)             │
                            │  └──────────────────────────────────────┘
                            │
                            │
                            │ (Optional)
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    SEAT_ASSIGNMENT                          │
├─────────────────────────────────────────────────────────────┤
│ PK  id (INT, AUTO_INCREMENT)                                │
│ FK  booking_id (INT, NOT NULL)                              │
│     nomor_kursi (VARCHAR(10), NOT NULL)                     │
│     created_at (DATETIME)                                   │
│                                                              │
│ UNIQUE (booking_id, nomor_kursi)                            │
└─────────────────────────────────────────────────────────────┘
```

## Relationships

### User ↔ Booking
- **Type:** One-to-Many
- **Cardinality:** 1 User : Many Bookings
- **Foreign Key:** `booking.user_id` → `user.id`
- **Cascade:** DELETE CASCADE (if user deleted, bookings deleted)

### Flight ↔ Booking
- **Type:** One-to-Many
- **Cardinality:** 1 Flight : Many Bookings
- **Foreign Key:** `booking.flight_id` → `flight.id`
- **Cascade:** DELETE RESTRICT (cannot delete flight with bookings)

### Booking ↔ Seat Assignment
- **Type:** One-to-Many
- **Cardinality:** 1 Booking : Many Seat Assignments
- **Foreign Key:** `seat_assignment.booking_id` → `booking.id`
- **Cascade:** DELETE CASCADE

## Key Constraints

### Primary Keys
- `user.id`
- `flight.id`
- `booking.id`
- `seat_assignment.id`

### Unique Constraints
- `user.email`
- `flight.nomor_penerbangan`
- `booking.nomor_booking`
- `seat_assignment(booking_id, nomor_kursi)` - composite unique

### Foreign Key Constraints
- `booking.user_id` → `user.id`
- `booking.flight_id` → `flight.id`
- `seat_assignment.booking_id` → `booking.id`

## Index Strategy

### User Table
- `idx_email` - Fast login/user lookup
- `idx_nomor_telepon` - Fast phone lookup

### Flight Table
- `idx_nomor_penerbangan` - Fast flight lookup
- `idx_asal` - Fast origin search
- `idx_tujuan` - Fast destination search
- `idx_waktu_keberangkatan` - Fast time-based sorting
- `idx_status` - Fast status filtering

### Booking Table
- `idx_user_id` - Fast user booking history
- `idx_flight_id` - Fast flight booking list
- `idx_tanggal_pemesanan` - Fast date sorting
- `idx_status_pemesanan` - Fast status filtering
- `idx_nomor_booking` - Fast booking lookup

## Query Patterns Supported

1. **User Operations:**
   - Login by email (indexed)
   - Get user bookings (indexed)
   - Update loyalty points

2. **Flight Operations:**
   - Search by route (indexed on asal, tujuan)
   - Filter by date (indexed on waktu_keberangkatan)
   - Get flight details by number (indexed)

3. **Booking Operations:**
   - Create booking (with foreign key validation)
   - Get user's bookings (indexed on user_id)
   - Get flight's bookings (indexed on flight_id)
   - Update booking status (indexed on status)

4. **Analytics:**
   - Flight capacity calculations
   - Revenue reports
   - Popular routes
   - User loyalty tracking

