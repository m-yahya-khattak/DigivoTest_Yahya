# Soal 6: MongoDB Database Design - Product Collection

## Description
MongoDB collection design for a product table containing: id, product, stock quantity, and total sold.

## Requirements

- **id** - Product identifier
- **product** - Product name/information
- **stock quantity** - Current stock available
- **total sold** - Total number of products sold

## MongoDB Collection Design

### Collection Name: `products`

### Document Structure

```javascript
{
  "_id": ObjectId("..."),           // MongoDB auto-generated ID
  "product_id": "PROD001",          // Custom product ID (optional, for business logic)
  "product": "Laptop Dell XPS 15",  // Product name/description
  "stock_quantity": 50,             // Current stock available
  "total_sold": 120                  // Total number of products sold
}
```

### Indexes

```javascript
// Index on product_id for fast lookups
db.products.createIndex({ "product_id": 1 }, { unique: true })

// Index on product name for search
db.products.createIndex({ "product": "text" })

// Compound index for stock queries
db.products.createIndex({ "stock_quantity": 1, "total_sold": -1 })
```

## Design Rationale

### 1. Document Structure
- **`_id`**: MongoDB's default ObjectId (unique, indexed automatically)
- **`product_id`**: Optional custom ID for business logic (e.g., SKU, barcode)
- **`product`**: Product name/description (string)
- **`stock_quantity`**: Integer representing current inventory
- **`total_sold`**: Integer representing cumulative sales

### 2. Index Strategy
- **Unique index on `product_id`**: Ensures no duplicate product IDs
- **Text index on `product`**: Enables full-text search on product names
- **Compound index**: Optimizes queries filtering by stock and sorting by sales

### 3. Data Types
- All numeric fields use `NumberInt()` or `NumberLong()` for consistency
- Product name stored as string for flexibility

## MongoDB Commands

### Create Collection

```javascript
use digivo_products;

// Collection is created automatically on first insert
```

### Insert Sample Documents

```javascript
db.products.insertMany([
  {
    product_id: "PROD001",
    product: "Laptop Dell XPS 15",
    stock_quantity: 50,
    total_sold: 120
  },
  {
    product_id: "PROD002",
    product: "iPhone 15 Pro",
    stock_quantity: 30,
    total_sold: 250
  },
  {
    product_id: "PROD003",
    product: "Samsung Galaxy S24",
    stock_quantity: 25,
    total_sold: 180
  }
]);
```

### Create Indexes

```javascript
// Unique index on product_id
db.products.createIndex(
  { "product_id": 1 }, 
  { unique: true, name: "idx_product_id" }
);

// Text index for product search
db.products.createIndex(
  { "product": "text" },
  { name: "idx_product_text" }
);

// Compound index for stock and sales queries
db.products.createIndex(
  { "stock_quantity": 1, "total_sold": -1 },
  { name: "idx_stock_sold" }
);
```

### Query Examples

```javascript
// Find product by product_id
db.products.findOne({ product_id: "PROD001" });

// Find products with low stock (less than 20)
db.products.find({ stock_quantity: { $lt: 20 } });

// Find top-selling products (sorted by total_sold)
db.products.find().sort({ total_sold: -1 }).limit(10);

// Search products by name
db.products.find({ $text: { $search: "Laptop" } });

// Update stock quantity
db.products.updateOne(
  { product_id: "PROD001" },
  { $inc: { stock_quantity: -1, total_sold: 1 } }
);
```

## Schema Validation (Optional)

For production, you can add schema validation:

```javascript
db.createCollection("products", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["product", "stock_quantity", "total_sold"],
      properties: {
        product: {
          bsonType: "string",
          description: "Product name is required and must be a string"
        },
        stock_quantity: {
          bsonType: "int",
          minimum: 0,
          description: "Stock quantity must be a non-negative integer"
        },
        total_sold: {
          bsonType: "int",
          minimum: 0,
          description: "Total sold must be a non-negative integer"
        },
        product_id: {
          bsonType: "string",
          description: "Product ID must be a string"
        }
      }
    }
  }
});
```

## Best Practices

1. **Use `product_id` for business logic**: While `_id` is unique, `product_id` provides human-readable identifiers
2. **Atomic updates**: Use `$inc` operator for stock updates to ensure atomicity
3. **Index optimization**: Create indexes based on query patterns
4. **Data validation**: Use schema validation in production
5. **Naming conventions**: Use snake_case for field names (common in MongoDB)

## Notes

- MongoDB automatically creates `_id` field (ObjectId)
- `product_id` is optional but recommended for business use
- `stock_quantity` and `total_sold` should be updated atomically
- Consider adding `created_at` and `updated_at` timestamps for audit trails

