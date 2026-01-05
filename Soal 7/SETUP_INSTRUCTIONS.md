# Setup Instructions - Soal 7

## Prerequisites
- MongoDB installed and running
- MongoDB Compass or mongosh shell

## Step 1: Start MongoDB

Make sure MongoDB is running (if not already running from Question 6).

## Step 2: Create Database and Collection

### Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to your MongoDB instance
3. Open the MONGOSH tab at the bottom
4. Copy-paste the commands from `schema.js`:

```javascript
use digivo_orders;

db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["product", "order_quantity", "email", "order_date"],
      properties: {
        product: {
          bsonType: "string",
          description: "Product name is required and must be a string"
        },
        order_quantity: {
          bsonType: "int",
          minimum: 1,
          description: "Order quantity must be a positive integer"
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "Email must be a valid email address"
        },
        order_date: {
          bsonType: "date",
          description: "Order date must be a date"
        },
        order_id: {
          bsonType: "string",
          description: "Order ID must be a string (optional)"
        }
      }
    }
  }
});

// Create indexes
db.orders.createIndex({ "order_id": 1 }, { unique: true, name: "idx_order_id", sparse: true });
db.orders.createIndex({ "email": 1 }, { name: "idx_email" });
db.orders.createIndex({ "order_date": -1 }, { name: "idx_order_date" });
db.orders.createIndex({ "email": 1, "order_date": -1 }, { name: "idx_email_date" });
db.orders.createIndex({ "product": 1 }, { name: "idx_product" });

// Insert sample data
db.orders.insertMany([
  {
    order_id: "ORD001",
    product: "Laptop Dell XPS 15",
    order_quantity: 2,
    email: "john.doe@example.com",
    order_date: new Date("2026-01-04T10:30:00Z")
  },
  {
    order_id: "ORD002",
    product: "iPhone 15 Pro",
    order_quantity: 1,
    email: "jane.smith@example.com",
    order_date: new Date("2026-01-04T11:15:00Z")
  },
  {
    order_id: "ORD003",
    product: "Samsung Galaxy S24",
    order_quantity: 3,
    email: "john.doe@example.com",
    order_date: new Date("2026-01-04T14:20:00Z")
  },
  {
    order_id: "ORD004",
    product: "MacBook Pro M3",
    order_quantity: 1,
    email: "bob.wilson@example.com",
    order_date: new Date("2026-01-05T09:00:00Z")
  },
  {
    order_id: "ORD005",
    product: "iPad Air 5th Gen",
    order_quantity: 2,
    email: "jane.smith@example.com",
    order_date: new Date("2026-01-05T15:45:00Z")
  },
  {
    order_id: "ORD006",
    product: "Laptop Dell XPS 15",
    order_quantity: 1,
    email: "alice.brown@example.com",
    order_date: new Date("2026-01-06T10:00:00Z")
  }
]);
```

## Step 3: Verify Collection

In MongoDB Compass MONGOSH:

```javascript
// Check collection exists
db.orders.countDocuments();

// View sample documents
db.orders.find().pretty();

// Check indexes
db.orders.getIndexes();
```

## Step 4: Test Queries

Run sample queries from `sample_queries.js`:

```javascript
// Find all orders
db.orders.find().pretty();

// Find orders for a customer
db.orders.find({ email: "john.doe@example.com" }).pretty();

// Find orders by date
db.orders.find({
  order_date: {
    $gte: ISODate("2026-01-04T00:00:00Z"),
    $lte: ISODate("2026-01-04T23:59:59Z")
  }
}).pretty();
```

## Verification

### Check Collection Structure

```javascript
db.orders.findOne();
```

Should return a document with:
- `_id` (ObjectId)
- `order_id` (string)
- `product` (string)
- `order_quantity` (number)
- `email` (string)
- `order_date` (ISODate)

### Check Indexes

```javascript
db.orders.getIndexes();
```

Should show:
- `_id_` (automatic)
- `idx_order_id` (unique)
- `idx_email`
- `idx_order_date`
- `idx_email_date` (compound)
- `idx_product`

### Test Queries

```javascript
// Find all orders
db.orders.find().pretty();

// Find by order_id
db.orders.findOne({ order_id: "ORD001" });

// Customer order history
db.orders.find({ email: "john.doe@example.com" })
  .sort({ order_date: -1 })
  .pretty();
```

## Troubleshooting

### Collection Already Exists
If collection exists, you can drop and recreate:
```javascript
db.orders.drop();
// Then run schema.js again
```

### Index Creation Failed
- Check if indexes already exist: `db.orders.getIndexes()`
- Drop and recreate if needed: `db.orders.dropIndex("index_name")`

### Schema Validation Error
- Check document structure matches schema
- Verify all required fields are present
- Check data types match schema definition
- Ensure email matches regex pattern

### Date Format Issues
- Always use `ISODate()` or `new Date()` for dates
- Don't use string dates

## Next Steps

After setup:
1. Database created
2. Collection created with validation
3. Indexes created
4. Sample data inserted
5. Ready for queries

The collection is ready for use in your application or for testing with the sample queries.

