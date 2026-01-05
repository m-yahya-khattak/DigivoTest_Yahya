# Setup Instructions - Soal 9

## Prerequisites
- Node.js installed
- MongoDB installed and running
- Collections from Questions 6, 7, and 8 created

## Important: MongoDB Replica Set

**MongoDB transactions require a replica set** (even for development). If you're using a standalone MongoDB instance, you need to convert it to a replica set.

### Option 1: Use MongoDB Atlas (Cloud)
- Free tier available
- Already configured as replica set
- Update `MONGODB_URI` in `.env`

### Option 2: Convert Standalone to Replica Set (Local)

1. Stop MongoDB service
2. Edit MongoDB config file (usually `mongod.cfg`):
   ```yaml
   replication:
     replSetName: "rs0"
   ```
3. Start MongoDB
4. Connect to MongoDB shell:
   ```javascript
   mongosh
   rs.initiate()
   ```
5. Verify:
   ```javascript
   rs.status()
   ```

## Step 1: Install Dependencies

```powershell
cd "Soal 9"
npm install
```

## Step 2: Configure Environment

Create `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=digivo_ecommerce
```

## Step 3: Verify Collections Exist

Make sure you have created:
- `digivo_products.products` (Question 6)
- `digivo_orders.orders` (Question 7)
- `digivo_cart.shopping_cart` (Question 8)

## Step 4: Setup Test Data

### Add Product with Stock

In MongoDB Compass, run:

```javascript
use digivo_products;

db.products.updateOne(
  { product: "Laptop Dell XPS 15" },
  { 
    $set: { 
      product: "Laptop Dell XPS 15",
      stock_quantity: 10,
      total_sold: 0
    }
  },
  { upsert: true }
);
```

### Add Item to Cart

```javascript
use digivo_cart;

db.shopping_cart.updateOne(
  { email: "john.doe@example.com", product: "Laptop Dell XPS 15" },
  {
    $set: {
      email: "john.doe@example.com",
      product: "Laptop Dell XPS 15",
      order_quantity: 2,
      date_added_to_cart: new Date()
    }
  },
  { upsert: true }
);
```

## Step 5: Run Checkout

```powershell
node checkout.js
```

Expected output:
```
Connected to MongoDB
Database connection test successful

============================================================
Example 1: Checkout all items in cart
============================================================

Processing checkout for: john.doe@example.com

Checkout successful.
   Order ID: ORD1234567890
   Items ordered: 1
   Cart items removed: 1
```

## Step 6: Verify Results

### Check Product Stock

```javascript
use digivo_products;
db.products.findOne({ product: "Laptop Dell XPS 15" });
// stock_quantity should be reduced
```

### Check Order Created

```javascript
use digivo_orders;
db.orders.find({ email: "john.doe@example.com" }).pretty();
// Should see new order
```

### Check Cart Cleared

```javascript
use digivo_cart;
db.shopping_cart.find({ email: "john.doe@example.com" });
// Should be empty
```

## Troubleshooting

### "Transaction numbers are only allowed on a replica set"
- MongoDB must be configured as replica set
- See "MongoDB Replica Set" section above

### "Collection not found"
- Make sure collections from Questions 6, 7, 8 are created
- Check database names match

### "Insufficient stock"
- Add stock to products collection
- Check product name matches exactly

### Connection Error
- Verify MongoDB is running
- Check `MONGODB_URI` in `.env`
- Test connection: `mongosh mongodb://localhost:27017`

## Testing Error Scenarios

### Test Empty Cart
```javascript
// Clear cart first
use digivo_cart;
db.shopping_cart.deleteMany({ email: "test@example.com" });

// Then run checkout - should fail with "Cart is empty"
```

### Test Insufficient Stock
```javascript
// Set low stock
use digivo_products;
db.products.updateOne(
  { product: "Laptop Dell XPS 15" },
  { $set: { stock_quantity: 1 } }
);

// Add item with quantity 2 to cart
// Run checkout - should fail with "Insufficient stock"
```

## Next Steps

After setup:
1. Dependencies installed
2. Environment configured
3. Collections verified
4. Test data setup
5. Checkout working
6. Transaction verified

Setup is complete and ready for use.

