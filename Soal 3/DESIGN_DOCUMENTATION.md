# Database Design Documentation - Flight Ticket Booking System

## Design Rationale

### 1. User Table Design

**Fields:**
- `id`: Primary key (auto-increment)
- `nama`: User's full name
- `email`: Unique identifier for login/communication
- `nomor_telepon`: Contact information
- `loyalty_points`: Bonus feature - tracks user rewards

**Indexes:**
- `idx_email`: Critical for login and user lookup (O(log n) instead of O(n))
- `idx_nomor_telepon`: Fast lookup by phone number

**Why:**
- Email is unique to prevent duplicate accounts
- Indexes on email and phone enable fast user searches
- Loyalty points stored as integer for efficient calculations

---

### 2. Flight Table Design

**Fields:**
- `id`: Primary key
- `nomor_penerbangan`: Unique flight identifier (e.g., "GA-101")
- `asal`, `tujuan`: Origin and destination cities
- `waktu_keberangkatan`, `waktu_kedatangan`: Flight times
- `kapasitas`: Total seats available
- `harga_tiket`: Ticket price
- `status`: Flight status (scheduled, delayed, cancelled, completed)

**Indexes:**
- `idx_nomor_penerbangan`: Fast lookup by flight number
- `idx_asal`, `idx_tujuan`: Fast search for routes
- `idx_waktu_keberangkatan`: Critical for sorting flights by time
- `idx_status`: Fast filtering by flight status

**Why:**
- Multiple indexes support common queries:
  - "Find flights from Jakarta to Bali"
  - "Show upcoming flights"
  - "Find flight by number"
- ENUM for status ensures data consistency

---

### 3. Booking Table Design

**Fields:**
- `id`: Primary key
- `user_id`: Foreign key to User table
- `flight_id`: Foreign key to Flight table
- `tanggal_pemesanan`: When booking was made
- `status_pemesanan`: Booking status (pending, confirmed, cancelled, completed)
- `jumlah_kursi`: Number of seats booked
- `total_harga`: Total price for the booking
- `nomor_booking`: Unique booking reference number

**Foreign Keys:**
- `user_id` → `user.id` (CASCADE DELETE)
  - If user is deleted, their bookings are deleted
  - Prevents orphaned booking records
  
- `flight_id` → `flight.id` (RESTRICT DELETE)
  - Prevents deletion of flights with active bookings
  - Ensures data integrity

**Indexes:**
- `idx_user_id`: Fast lookup of all user's bookings
- `idx_flight_id`: Fast lookup of all bookings for a flight
- `idx_tanggal_pemesanan`: Fast sorting by booking date
- `idx_status_pemesanan`: Fast filtering by status
- `idx_nomor_booking`: Fast lookup by booking number

**Why:**
- Foreign keys ensure referential integrity
- Multiple indexes support different query patterns
- `nomor_booking` is unique for easy reference

---

### 4. Seat Assignment Table (Optional Enhancement)

**Purpose:** Track specific seat numbers for each booking

**Fields:**
- `id`: Primary key
- `booking_id`: Foreign key to Booking
- `nomor_kursi`: Seat number (e.g., "12A", "15B")

**Why:**
- Allows seat selection functionality
- Prevents double-booking of same seat
- Composite unique key ensures one seat per booking

---

## Query Efficiency Considerations

### Common Query Patterns

1. **User Login/Search:**
   ```sql
   SELECT * FROM user WHERE email = ?;
   ```
   - Index on `email` makes this O(log n)

2. **Flight Search:**
   ```sql
   SELECT * FROM flight 
   WHERE asal = ? AND tujuan = ? AND waktu_keberangkatan >= ?;
   ```
   - Indexes on `asal`, `tujuan`, `waktu_keberangkatan` optimize this

3. **User's Booking History:**
   ```sql
   SELECT * FROM booking WHERE user_id = ? ORDER BY tanggal_pemesanan DESC;
   ```
   - Index on `user_id` and `tanggal_pemesanan` optimizes this

4. **Flight Capacity Check:**
   ```sql
   SELECT SUM(jumlah_kursi) FROM booking 
   WHERE flight_id = ? AND status_pemesanan = 'confirmed';
   ```
   - Index on `flight_id` and `status_pemesanan` optimizes this

### Index Strategy

**Single Column Indexes:**
- Used for frequently filtered/searched columns
- Examples: email, flight number, booking number

**Composite Indexes (if needed in future):**
- Could add: `(asal, tujuan, waktu_keberangkatan)` for route searches
- Could add: `(user_id, status_pemesanan)` for user's active bookings

**When to Add More Indexes:**
- Monitor slow queries using `EXPLAIN`
- Add indexes based on actual query patterns
- Balance between read speed and write performance

---

## Data Integrity

### Constraints

1. **UNIQUE Constraints:**
   - `user.email` - No duplicate emails
   - `flight.nomor_penerbangan` - No duplicate flight numbers
   - `booking.nomor_booking` - No duplicate booking numbers

2. **Foreign Key Constraints:**
   - Ensure bookings reference valid users and flights
   - CASCADE/RESTRICT rules maintain data consistency

3. **ENUM Constraints:**
   - `flight.status` - Only valid status values
   - `booking.status_pemesanan` - Only valid booking statuses

4. **NOT NULL Constraints:**
   - Critical fields cannot be null
   - Ensures data completeness

---

## Scalability Considerations

### Current Design Supports:

- **100,000+ users:** Indexes on email/phone enable fast lookups
- **Millions of flights:** Indexes on origin/destination/time enable efficient searches
- **Millions of bookings:** Foreign keys and indexes maintain performance

### Future Optimizations (if needed):

1. **Partitioning:**
   - Partition `booking` table by `tanggal_pemesanan` (by month/year)
   - Partition `flight` table by `waktu_keberangkatan`

2. **Read Replicas:**
   - Use read replicas for reporting queries
   - Keep master for writes

3. **Caching:**
   - Cache frequently accessed flights
   - Cache user booking history

4. **Archive Old Data:**
   - Move completed bookings older than 2 years to archive table
   - Keep active database lean

---

## Sample Data

See `database/schema.sql` for sample INSERT statements (commented out).

To insert sample data:
1. Uncomment the INSERT statements in `schema.sql`
2. Run the schema file again (or just the INSERT statements)

---

## Testing the Schema

### Verify Tables Created:
```sql
USE digivo_flight_booking;
SHOW TABLES;
```

### Check Indexes:
```sql
SHOW INDEXES FROM user;
SHOW INDEXES FROM flight;
SHOW INDEXES FROM booking;
```

### Test Foreign Keys:
```sql
-- This should fail (flight doesn't exist)
INSERT INTO booking (user_id, flight_id, jumlah_kursi, total_harga, nomor_booking)
VALUES (1, 999, 1, 1000000, 'TEST-001');
```

### Test Query Performance:
```sql
EXPLAIN SELECT * FROM flight WHERE asal = 'Jakarta' AND tujuan = 'Bali';
```

---

## Summary

**All Requirements Met:**
- User table with name, email, phone
- Flight table with flight number, origin, destination, departure time
- Booking table connecting users and flights
- Booking date, status, and seat count
- Loyalty points (bonus)
- Query efficiency considerations

**Best Practices:**
- Proper indexing strategy
- Foreign key constraints
- Appropriate data types
- Scalable design

