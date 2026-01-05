# MongoDB Order Collection - Design Documentation

## Overview

This document describes the MongoDB collection design for an order management system. The collection stores order information including product, quantity, customer email, and order date.

## Collection Name

**`orders`**

## Document Structure

### Required Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `product` | String | Product name/description | "Laptop Dell XPS 15" |
| `order_quantity` | Integer | Quantity ordered | 2 |
| `email` | String | Customer email address | "john.doe@example.com" |
| `order_date` | Date | Order date and time | ISODate("2026-01-04T10:30:00Z") |

### Optional Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `_id` | ObjectId | MongoDB auto-generated unique ID | ObjectId("...") |
| `order_id` | String | Custom order identifier (invoice number) | "ORD001" |

### Sample Document

```json
{
  "_id": ObjectId("65a1b2c3d4e5f6a7b8c9d0e1"),
  "order_id": "ORD001",
  "product": "Laptop Dell XPS 15",
  "order_quantity": 2,
  "email": "john.doe@example.com",
  "order_date": ISODate("2026-01-04T10:30:00Z")
}
```

## Indexes

### 1. Unique Index on `order_id`

```javascript
db.orders.createIndex(
  { "order_id": 1 }, 
  { unique: true, name: "idx_order_id", sparse: true }
);
```

**Purpose:**
- Ensures no duplicate order IDs
- Fast lookups by order_id
- `sparse: true` allows documents without order_id

**Use Cases:**
- Finding order by ID
- Preventing duplicate entries

### 2. Index on `email`

```javascript
db.orders.createIndex(
  { "email": 1 },
  { name: "idx_email" }
);
```

**Purpose:**
- Fast queries for customer order history
- Supports customer lookup queries

**Use Cases:**
- Customer order history
- Customer analytics
- Email-based filtering

### 3. Index on `order_date`

```javascript
db.orders.createIndex(
  { "order_date": -1 },
  { name: "idx_order_date" }
);
```

**Purpose:**
- Optimizes date range queries
- Supports sorting by date (newest first)
- Efficient for time-based analytics

**Use Cases:**
- Recent orders
- Date range queries
- Sales reports by date

### 4. Compound Index on `email` and `order_date`

```javascript
db.orders.createIndex(
  { "email": 1, "order_date": -1 },
  { name: "idx_email_date" }
);
```

**Purpose:**
- Optimizes customer order history queries
- Supports filtering by email and sorting by date
- Most efficient for customer-specific queries

**Use Cases:**
- Customer order history (sorted by date)
- Customer purchase patterns
- Recent orders for a customer

### 5. Index on `product`

```javascript
db.orders.createIndex(
  { "product": 1 },
  { name: "idx_product" }
);
```

**Purpose:**
- Fast queries for product sales analysis
- Supports product-based filtering

**Use Cases:**
- Product sales reports
- Product popularity analysis
- Inventory planning

## Schema Validation

The collection uses MongoDB schema validation to ensure data integrity:

```javascript
{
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
```

**Validation Rules:**
- `product` must be a string
- `order_quantity` must be an integer >= 1
- `email` must be a string matching email pattern
- `order_date` must be a date
- `order_id` is optional but must be a string if provided

## Query Patterns

### 1. Find by Order ID
```javascript
db.orders.findOne({ order_id: "ORD001" });
```
**Index Used:** `idx_order_id`

### 2. Customer Order History
```javascript
db.orders.find({ email: "john.doe@example.com" })
  .sort({ order_date: -1 });
```
**Index Used:** `idx_email_date` (compound index)

### 3. Date Range Queries
```javascript
db.orders.find({
  order_date: {
    $gte: ISODate("2026-01-01"),
    $lte: ISODate("2026-01-31")
  }
});
```
**Index Used:** `idx_order_date`

### 4. Product Sales Analysis
```javascript
db.orders.find({ product: "Laptop Dell XPS 15" });
```
**Index Used:** `idx_product`

### 5. Recent Orders
```javascript
db.orders.find()
  .sort({ order_date: -1 })
  .limit(10);
```
**Index Used:** `idx_order_date`

## Best Practices

### 1. Date Handling
Always use `ISODate()` or `new Date()` for proper date handling:
```javascript
// Recommended - ISODate
order_date: ISODate("2026-01-04T10:30:00Z")

// Recommended - new Date()
order_date: new Date("2026-01-04T10:30:00Z")

// Not recommended - String
order_date: "2026-01-04"
```

### 2. Email Validation
- Schema validation includes regex pattern for email
- Consider additional validation at application level
- Normalize email (lowercase) for consistency

### 3. Index Usage
- Compound index `idx_email_date` is most efficient for customer queries
- Use `explain()` to verify index usage
- Monitor query performance

### 4. Data Consistency
- Use transactions for multi-document operations
- Validate data before insertion
- Use schema validation in production

## Considerations

### Scalability
- Indexes improve read performance but slow down writes
- Consider sharding for very large collections
- Monitor index size and query performance

### Data Integrity
- Schema validation prevents invalid data
- Use transactions for complex operations
- Consider adding `status`, `total_price`, or `shipping_address` for real-world scenarios

### Future Enhancements
- Add order status (pending, confirmed, shipped, delivered, cancelled)
- Add total price/amount
- Add shipping address
- Add payment information
- Add order items array (for multiple products per order)
- Add customer reference (link to users collection)
- Add version history for order updates

## Relationship with Other Collections

### Products Collection (Question 6)
- `orders.product` can reference `products.product` or `products.product_id`
- Useful for joining order data with product information
- Enables sales analysis by product

### Shopping Cart Collection (Question 8)
- Orders are created from shopping carts
- Cart items become order items
- Cart is cleared after order creation

### Transactions (Question 9)
- Order creation is part of checkout transaction
- Stock updates happen during order creation
- All operations must be atomic

## Example Use Cases

1. **E-commerce Order Management**
   - Track customer orders
   - Generate order history
   - Process order fulfillment

2. **Sales Analytics**
   - Product sales reports
   - Customer purchase patterns
   - Date-based sales analysis

3. **Customer Service**
   - Look up customer orders
   - Track order status
   - Handle order inquiries

4. **Inventory Management**
   - Link orders to product stock
   - Track product demand
   - Plan inventory restocking

