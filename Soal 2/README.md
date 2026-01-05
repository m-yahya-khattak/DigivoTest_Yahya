# Soal 2: Order Table with Unique Code Generation

## Description
Node.js application for managing orders with unique code generation system. Ensures no duplicate codes in the range 1-10.

## Features
- MySQL database integration
- Unique code generation (1-10 range)
- Automatic duplicate prevention
- Order management functions
- Generate 50+ transactions
- Fixed product price: Rp 299,000

## Requirements
- Node.js v18+
- MySQL 8.0+
- Database: `digivo_test`

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Database

Create `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=digivo_test
DB_PORT=3306
```

### 3. Create Database and Table

Run the SQL schema:
```bash
mysql -u root -p < database/schema.sql
```

Or manually:
```sql
mysql -u root -p
source database/schema.sql
```

### 4. Test Connection
```bash
node index.js
```

### 5. Generate 50 Orders
```bash
npm run generate
```

## Project Structure

```
Soal 2/
├── index.js                    # Main application
├── generateOrders.js          # Generate 50 orders script
├── config/
│   └── database.js            # MySQL connection configuration
├── models/
│   └── orderModel.js          # Order database operations
├── utils/
│   └── uniqueCodeGenerator.js # Unique code generation logic
└── database/
    └── schema.sql             # Database schema
```

## Database Schema

### Order Table
- `id` - Auto increment primary key
- `produk_id` - Product ID
- `nama_produk` - Product name
- `harga` - Price (default: 299000)
- `kode_unik` - Unique code (1-10, UNIQUE constraint)
- `status` - Order status
- `tanggal` - Order date/time

## Unique Code Generation

The system ensures:
- Codes are only between 1 and 10
- No duplicate codes exist
- Automatic code assignment
- Transaction-safe (prevents race conditions)

### How It Works

1. Checks all currently used codes
2. Finds available codes (1-10)
3. Randomly selects from available codes
4. If all codes are used, reuses oldest code (FIFO)

## Usage Examples

### Create a Single Order
```javascript
const orderModel = require('./models/orderModel');

const order = await orderModel.createOrder({
  produk_id: 1,
  nama_produk: 'Produk A',
  harga: 299000,
  status: 'pending'
});
```

### Get All Orders
```javascript
const orders = await orderModel.getAllOrders();
```

### Get Order Statistics
```javascript
const stats = await orderModel.getOrderStatistics();
console.log(stats);
```

## Scripts

- `npm start` - Run main application (demo)
- `npm run generate` - Generate 50 orders

## Verification

After generating orders, verify:
- Total orders: 50+
- All codes are between 1-10
- No duplicate codes exist
- All prices are Rp 299,000

## Notes

- The UNIQUE constraint on `kode_unik` prevents duplicates at database level
- The CHECK constraint ensures codes are only 1-10
- Transaction handling ensures atomic operations
- Code generation is thread-safe

