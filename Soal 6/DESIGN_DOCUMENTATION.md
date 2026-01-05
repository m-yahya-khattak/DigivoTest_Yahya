# MongoDB Product Collection - Design Documentation

## Overview

This document describes the MongoDB collection design for a product management system. The collection stores product information including stock quantity and total sales.

## Collection Name

**`products`**

## Document Structure

### Required Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `product` | String | Product name/description | "Laptop Dell XPS 15" |
| `stock_quantity` | Integer | Current stock available | 50 |
| `total_sold` | Integer | Total number of products sold | 120 |

### Optional Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `_id` | ObjectId | MongoDB auto-generated unique ID | ObjectId("...") |
| `product_id` | String | Custom product identifier (SKU/barcode) | "PROD001" |

### Sample Document

```json
{
  "_id": ObjectId("65a1b2c3d4e5f6a7b8c9d0e1"),
  "product_id": "PROD001",
  "product": "Laptop Dell XPS 15",
  "stock_quantity": 50,
  "total_sold": 120
}
```

## Indexes

### 1. Unique Index on `product_id`

```javascript
db.products.createIndex(
  { "product_id": 1 }, 
  { unique: true, name: "idx_product_id", sparse: true }
);
```

**Purpose:**
- Ensures no duplicate product IDs
- Fast lookups by product_id
- `sparse: true` allows documents without product_id

**Use Cases:**
- Finding product by ID
- Preventing duplicate entries

### 2. Text Index on `product`

```javascript
db.products.createIndex(
  { "product": "text" },
  { name: "idx_product_text" }
);
```

**Purpose:**
- Enables full-text search on product names
- Supports search queries like "Laptop" or "iPhone"

**Use Cases:**
- Product search functionality
- Finding products by keywords

### 3. Compound Index on Stock and Sales

```javascript
db.products.createIndex(
  { "stock_quantity": 1, "total_sold": -1 },
  { name: "idx_stock_sold" }
);
```

**Purpose:**
- Optimizes queries filtering by stock and sorting by sales
- Supports range queries on stock with sales sorting

**Use Cases:**
- Finding low-stock products sorted by popularity
- Inventory management queries

### 4. Index on `stock_quantity`

```javascript
db.products.createIndex(
  { "stock_quantity": 1 },
  { name: "idx_stock_quantity" }
);
```

**Purpose:**
- Fast queries for stock-based filtering
- Supports range queries (e.g., stock < 20)

**Use Cases:**
- Finding out-of-stock items
- Low stock alerts

## Schema Validation

The collection uses MongoDB schema validation to ensure data integrity:

```javascript
{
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
        description: "Product ID must be a string (optional)"
      }
    }
  }
}
```

**Validation Rules:**
- `product` must be a string
- `stock_quantity` must be an integer >= 0
- `total_sold` must be an integer >= 0
- `product_id` is optional but must be a string if provided

## Query Patterns

### 1. Find by Product ID
```javascript
db.products.findOne({ product_id: "PROD001" });
```
**Index Used:** `idx_product_id`

### 2. Search by Product Name
```javascript
db.products.find({ $text: { $search: "Laptop" } });
```
**Index Used:** `idx_product_text`

### 3. Low Stock Alert
```javascript
db.products.find({ stock_quantity: { $lt: 20 } });
```
**Index Used:** `idx_stock_quantity`

### 4. Top Selling Products
```javascript
db.products.find()
  .sort({ total_sold: -1 })
  .limit(10);
```
**Index Used:** `idx_stock_sold` (if filtering by stock) or collection scan

### 5. Update Stock (Atomic)
```javascript
db.products.updateOne(
  { product_id: "PROD001" },
  { $inc: { stock_quantity: -1, total_sold: 1 } }
);
```
**Index Used:** `idx_product_id`

## Best Practices

### 1. Atomic Updates
Always use `$inc` operator for stock updates to ensure atomicity:
```javascript
// Recommended - Atomic operation
db.products.updateOne(
  { product_id: "PROD001" },
  { $inc: { stock_quantity: -1, total_sold: 1 } }
);

// Not recommended - Not atomic
db.products.updateOne(
  { product_id: "PROD001" },
  { $set: { 
      stock_quantity: currentStock - 1,
      total_sold: currentSold + 1
    }
  }
);
```

### 2. Index Usage
- Create indexes based on query patterns
- Monitor index usage with `explain()`
- Remove unused indexes to save space

### 3. Data Consistency
- Use transactions for multi-document operations
- Validate data before insertion
- Use schema validation in production

### 4. Performance
- Use projection to limit returned fields
- Use pagination for large result sets
- Monitor query performance with `explain()`

## Considerations

### Scalability
- Indexes improve read performance but slow down writes
- Consider sharding for very large collections
- Monitor index size and query performance

### Data Integrity
- Schema validation prevents invalid data
- Use transactions for complex operations
- Consider adding `created_at` and `updated_at` timestamps

### Future Enhancements
- Add product categories
- Add pricing information
- Add supplier information
- Add product images/metadata
- Add version history for stock changes

## Example Use Cases

1. **E-commerce Inventory Management**
   - Track stock levels
   - Monitor sales performance
   - Generate low stock alerts

2. **Sales Analytics**
   - Top-selling products
   - Stock turnover analysis
   - Sales trends

3. **Product Search**
   - Full-text search on product names
   - Filter by stock availability
   - Sort by popularity

