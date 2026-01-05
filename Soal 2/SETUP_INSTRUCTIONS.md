# Setup Instructions - Soal 2

## Prerequisites
- Node.js installed
- MySQL installed and running
- MySQL user with CREATE DATABASE privileges

## Step 1: Install Dependencies

```bash
cd "Soal 2"
npm install
```

## Step 2: Create .env File

Create a `.env` file in the `Soal 2` directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=digivo_test
DB_PORT=3306
```

**Important:** Replace `your_mysql_password` with your actual MySQL root password.

## Step 3: Create Database and Table

### Option A: Using MySQL Command Line

```bash
mysql -u root -p < database/schema.sql
```

Enter your MySQL password when prompted.

### Option B: Using MySQL Workbench or phpMyAdmin

1. Open MySQL Workbench or phpMyAdmin
2. Connect to your MySQL server
3. Open and execute `database/schema.sql`

### Option C: Manual SQL Execution

```bash
mysql -u root -p
```

Then in MySQL prompt:
```sql
source database/schema.sql
```

Or copy-paste the contents of `database/schema.sql` and execute.

## Step 4: Test Database Connection

```bash
node index.js
```

Expected output:
```
==================================================
Order Management System - Unique Code Generator
==================================================

1. Testing database connection...
Database connected successfully.

2. Current Order Statistics:
   Total Orders: 0
   Used Codes: 0/10
...
```

If you see connection errors, check:
- MySQL service is running
- `.env` file has correct credentials
- Database user has proper permissions

## Step 5: Generate 50 Orders

```bash
npm run generate
```

Or:
```bash
node generateOrders.js
```

This will:
- Create 50 orders
- Assign unique codes (1-10)
- Ensure no duplicates
- Show statistics

Expected output:
```
Generating 50 orders...

Order 1/50 created - ID: 1, Code: 3, Product: Produk A
Order 2/50 created - ID: 2, Code: 7, Product: Produk B
...
==================================================
Generation Complete!
==================================================
Successfully created: 50 orders
Errors: 0
```

## Step 6: Verify Results

### Check in MySQL:

```sql
USE digivo_test;

-- Count total orders
SELECT COUNT(*) as total_orders FROM `order`;

-- Check code distribution
SELECT kode_unik, COUNT(*) as count 
FROM `order` 
GROUP BY kode_unik 
ORDER BY kode_unik;

-- Verify no duplicates (should return empty)
SELECT kode_unik, COUNT(*) as count 
FROM `order` 
GROUP BY kode_unik 
HAVING COUNT(*) > 1;

-- View all orders
SELECT * FROM `order` ORDER BY tanggal DESC;
```

### Expected Results:
- Total orders: 50
- All codes are between 1-10
- No duplicate codes
- All prices are 299000

## Troubleshooting

### Error: "Access denied for user"
**Solution:** Check your `.env` file - make sure DB_USER and DB_PASSWORD are correct.

### Error: "Unknown database 'digivo_test'"
**Solution:** Run the schema.sql file to create the database.

### Error: "Table 'order' already exists"
**Solution:** The table exists. You can either:
- Drop it: `DROP TABLE IF EXISTS \`order\`;` then run schema.sql again
- Or continue (it's safe to have existing table)

### Error: "Duplicate entry for key 'unique_kode_unik'"
**Solution:** This shouldn't happen with the current code, but if it does:
- The unique code generator should handle this
- Check if there are existing orders with codes 1-10
- The system will reuse codes when all 10 are taken

### All codes 1-10 are in use
**Solution:** This is expected when you have more than 10 orders. The system will:
- Reuse codes from oldest orders (FIFO)
- Still maintain uniqueness (no two orders have the same code at the same time)

## Testing the Unique Code Generator

Run the main application to see code distribution:

```bash
node index.js
```

This shows:
- Current order statistics
- Used codes
- Available codes
- Creates an example order

## Next Steps

After setup is complete:
1. Database created
2. Table created
3. 50 orders generated
4. No duplicate codes verified

Setup is complete and ready for use.

