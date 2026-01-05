# Setup Instructions - Soal 6

## Prerequisites
- MongoDB installed and running
- MongoDB shell (mongosh) or MongoDB Compass

## Step 1: Start MongoDB

Make sure MongoDB is running:

```powershell
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ping')"
```

If not running, start MongoDB service:
```powershell
# Windows Service
net start MongoDB

# Or if using MongoDB as a service
# Start from Services (services.msc)
```

## Step 2: Create Database and Collection

### Option A: Using MongoDB Shell (mongosh)

```powershell
mongosh
```

Then run:
```javascript
use digivo_products;
```

### Option B: Using Schema File

**PowerShell:**
```powershell
Get-Content "Soal 6/schema.js" | mongosh
```

**Or if mongosh supports --file:**
```powershell
mongosh --file "Soal 6/schema.js"
```

**Or copy-paste the contents of `schema.js` into MongoDB shell:**
```powershell
mongosh
# Then copy-paste commands from schema.js
```

### Option C: Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to your MongoDB instance
3. Create new database: `digivo_products`
4. Create new collection: `products`
5. Copy-paste commands from `schema.js` into the shell

## Step 3: Verify Collection

```javascript
// In MongoDB shell
use digivo_products;

// Check collection exists
db.products.countDocuments();

// View sample documents
db.products.find().pretty();

// Check indexes
db.products.getIndexes();
```

## Step 4: Test Queries

Run sample queries from `sample_queries.js`:

```powershell
# In MongoDB shell
mongosh digivo_products

# Then copy-paste queries from sample_queries.js
```

Or use MongoDB Compass to run queries interactively.

## Verification

### Check Collection Structure

```javascript
db.products.findOne();
```

Should return a document with:
- `_id` (ObjectId)
- `product_id` (string)
- `product` (string)
- `stock_quantity` (number)
- `total_sold` (number)

### Check Indexes

```javascript
db.products.getIndexes();
```

Should show:
- `_id_` (automatic)
- `idx_product_id` (unique)
- `idx_product_text` (text)
- `idx_stock_sold` (compound)
- `idx_stock_quantity`

### Test Queries

```javascript
// Find all products
db.products.find().pretty();

// Find by product_id
db.products.findOne({ product_id: "PROD001" });

// Low stock query
db.products.find({ stock_quantity: { $lt: 20 } }).pretty();
```

## Troubleshooting

### MongoDB Not Running
```powershell
# Check MongoDB service status
Get-Service MongoDB

# Start MongoDB service
Start-Service MongoDB
```

### Connection Error
- Check MongoDB is listening on default port (27017)
- Verify connection string: `mongodb://localhost:27017`

### Index Creation Failed
- Check if indexes already exist: `db.products.getIndexes()`
- Drop and recreate if needed: `db.products.dropIndex("index_name")`

### Schema Validation Error
- Check document structure matches schema
- Verify all required fields are present
- Check data types match schema definition

## Next Steps

After setup:
1. Database created
2. Collection created with validation
3. Indexes created
4. Sample data inserted
5. Ready for queries

The collection is ready for use in your application or for testing with the sample queries.

