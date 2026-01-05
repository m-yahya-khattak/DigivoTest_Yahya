# Setup Instructions - Soal 8

## Prerequisites
- MongoDB installed and running
- MongoDB Compass or mongosh shell

## Step 1: Start MongoDB

Make sure MongoDB is running (if not already running from previous questions).

## Step 2: Create Database and Collection

### Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to your MongoDB instance
3. Open the MONGOSH tab at the bottom
4. Copy-paste the commands from `schema.js`:

```javascript
use digivo_cart;

db.createCollection("shopping_cart", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["product", "order_quantity", "email", "date_added_to_cart"],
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
        date_added_to_cart: {
          bsonType: "date",
          description: "Date added to cart must be a date"
        },
        cart_item_id: {
          bsonType: "string",
          description: "Cart item ID must be a string (optional)"
        }
      }
    }
  }
});

// Create indexes
db.shopping_cart.createIndex({ "email": 1 }, { name: "idx_email" });
db.shopping_cart.createIndex({ "date_added_to_cart": -1 }, { name: "idx_date_added" });
db.shopping_cart.createIndex({ "email": 1, "date_added_to_cart": -1 }, { name: "idx_email_date" });
db.shopping_cart.createIndex({ "email": 1, "product": 1 }, { unique: true, name: "idx_email_product_unique" });
db.shopping_cart.createIndex({ "product": 1 }, { name: "idx_product" });

// Insert sample data
db.shopping_cart.insertMany([
  {
    cart_item_id: "CART001",
    product: "Laptop Dell XPS 15",
    order_quantity: 2,
    email: "john.doe@example.com",
    date_added_to_cart: new Date("2026-01-04T10:30:00Z")
  },
  {
    cart_item_id: "CART002",
    product: "iPhone 15 Pro",
    order_quantity: 1,
    email: "john.doe@example.com",
    date_added_to_cart: new Date("2026-01-04T11:15:00Z")
  },
  {
    cart_item_id: "CART003",
    product: "Samsung Galaxy S24",
    order_quantity: 1,
    email: "jane.smith@example.com",
    date_added_to_cart: new Date("2026-01-04T14:20:00Z")
  },
  {
    cart_item_id: "CART004",
    product: "MacBook Pro M3",
    order_quantity: 1,
    email: "jane.smith@example.com",
    date_added_to_cart: new Date("2026-01-05T09:00:00Z")
  },
  {
    cart_item_id: "CART005",
    product: "iPad Air 5th Gen",
    order_quantity: 3,
    email: "bob.wilson@example.com",
    date_added_to_cart: new Date("2026-01-05T15:45:00Z")
  },
  {
    cart_item_id: "CART006",
    product: "Laptop Dell XPS 15",
    order_quantity: 1,
    email: "alice.brown@example.com",
    date_added_to_cart: new Date("2026-01-06T10:00:00Z")
  }
]);
```

## Step 3: Verify Collection

In MongoDB Compass MONGOSH:

```javascript
// Check collection exists
db.shopping_cart.countDocuments();

// View sample documents
db.shopping_cart.find().pretty();

// Check indexes
db.shopping_cart.getIndexes();
```

## Step 4: Test Queries

Run sample queries from `sample_queries.js`:

```javascript
// Find all items in a customer's cart
db.shopping_cart.find({ email: "john.doe@example.com" }).pretty();

// Test unique constraint - try to add duplicate product
// This should fail or update existing item
db.shopping_cart.insertOne({
  product: "Laptop Dell XPS 15",
  order_quantity: 1,
  email: "john.doe@example.com",
  date_added_to_cart: new Date()
});
// Should get duplicate key error due to unique index
```

## Verification

### Check Collection Structure

```javascript
db.shopping_cart.findOne();
```

Should return a document with:
- `_id` (ObjectId)
- `cart_item_id` (string)
- `product` (string)
- `order_quantity` (number)
- `email` (string)
- `date_added_to_cart` (ISODate)

### Check Indexes

```javascript
db.shopping_cart.getIndexes();
```

Should show:
- `_id_` (automatic)
- `idx_email`
- `idx_date_added`
- `idx_email_date` (compound)
- `idx_email_product_unique` (unique compound)
- `idx_product`

### Test Unique Constraint

```javascript
// Try to add duplicate product for same customer
// Should fail with duplicate key error
db.shopping_cart.insertOne({
  product: "Laptop Dell XPS 15",
  order_quantity: 1,
  email: "john.doe@example.com",
  date_added_to_cart: new Date()
});
```

## Troubleshooting

### Collection Already Exists
If collection exists, you can drop and recreate:
```javascript
db.shopping_cart.drop();
// Then run schema.js again
```

### Index Creation Failed
- Check if indexes already exist: `db.shopping_cart.getIndexes()`
- Drop and recreate if needed: `db.shopping_cart.dropIndex("index_name")`

### Duplicate Key Error
- This is expected! The unique compound index prevents duplicate products per customer
- Use `updateOne` with `upsert: true` to add/update items
- Or use `$inc` to increment quantity

### Schema Validation Error
- Check document structure matches schema
- Verify all required fields are present
- Check data types match schema definition
- Ensure email matches regex pattern

## Next Steps

After setup:
1. Database created
2. Collection created with validation
3. Indexes created (including unique constraint)
4. Sample data inserted
5. Ready for queries

The collection is ready for use in your application or for testing with the sample queries.

## Important Notes

- **Unique Constraint**: The compound unique index on `email` + `product` prevents duplicate products per customer
- **Upsert Pattern**: Use `updateOne` with `upsert: true` to add items (updates quantity if exists)
- **Cart Cleanup**: Consider implementing cleanup for old cart items (e.g., > 30 days)

