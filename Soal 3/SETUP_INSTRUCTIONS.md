# Setup Instructions - Soal 3

## Prerequisites
- MySQL installed and running
- MySQL user with CREATE DATABASE privileges

## Step 1: Create Database and Tables

### Option A: Using PowerShell

```powershell
Get-Content "Soal 3/database/schema.sql" | mysql -u root -p
```

Enter your MySQL password when prompted.

### Option B: Using MySQL Command Line

```bash
mysql -u root -p < "Soal 3/database/schema.sql"
```

### Option C: Manual Execution

1. Connect to MySQL:
   ```powershell
   mysql -u root -p
   ```

2. Execute the SQL file:
   ```sql
   source D:/codilityTest/digivoTest/Soal 3/database/schema.sql
   ```

   Or copy-paste the contents of `database/schema.sql` into MySQL.

## Step 2: Verify Database Creation

```sql
USE digivo_flight_booking;
SHOW TABLES;
```

You should see:
- `user`
- `flight`
- `booking`
- `seat_assignment`

## Step 3: Verify Table Structures

```sql
DESCRIBE user;
DESCRIBE flight;
DESCRIBE booking;
```

## Step 4: Check Indexes

```sql
SHOW INDEXES FROM user;
SHOW INDEXES FROM flight;
SHOW INDEXES FROM booking;
```

## Step 5: Test Sample Queries

See `README.md` for example queries you can run to test the schema.

## Optional: Insert Sample Data

1. Open `database/schema.sql`
2. Uncomment the INSERT statements (remove `/*` and `*/`)
3. Run those INSERT statements in MySQL

Or manually insert:

```sql
USE digivo_flight_booking;

-- Insert sample users
INSERT INTO `user` (nama, email, nomor_telepon, loyalty_points) VALUES
('John Doe', 'john.doe@example.com', '081234567890', 500),
('Jane Smith', 'jane.smith@example.com', '081234567891', 1200);

-- Insert sample flights
INSERT INTO `flight` (nomor_penerbangan, asal, tujuan, waktu_keberangkatan, waktu_kedatangan, kapasitas, harga_tiket) VALUES
('GA-101', 'Jakarta', 'Bali', '2024-12-20 08:00:00', '2024-12-20 10:30:00', 180, 1500000.00);

-- Insert sample booking
INSERT INTO `booking` (user_id, flight_id, tanggal_pemesanan, status_pemesanan, jumlah_kursi, total_harga, nomor_booking) VALUES
(1, 1, NOW(), 'confirmed', 2, 3000000.00, 'BK-20241215-001');
```

## Verification Checklist

- [ ] Database `digivo_flight_booking` created
- [ ] All 4 tables created (user, flight, booking, seat_assignment)
- [ ] Indexes created on all tables
- [ ] Foreign keys working correctly
- [ ] Can insert sample data
- [ ] Can run sample queries

## Troubleshooting

### Error: "Database already exists"
- This is fine - the schema uses `CREATE DATABASE IF NOT EXISTS`
- Continue with table creation

### Error: "Table already exists"
- Drop tables if needed: `DROP TABLE IF EXISTS booking, flight, user, seat_assignment;`
- Then run schema.sql again

### Error: "Foreign key constraint fails"
- Make sure you're inserting data in the correct order:
  1. Users first
  2. Flights second
  3. Bookings last (they reference users and flights)

## Next Steps

After setup:
1. Database schema created
2. All tables and indexes in place
3. Ready for application development

The schema is complete and ready for use.

