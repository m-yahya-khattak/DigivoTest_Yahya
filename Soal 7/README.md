# Soal 7: MongoDB Database Design - Order Collection

## Description
MongoDB collection design for an order table containing: id, product, order quantity, email, and order_date.

## Requirements

- **id** - Order identifier
- **product** - Product information
- **order quantity** - Quantity ordered
- **email** - Customer email
- **order_date** - Date of the order

## MongoDB Collection Design

### Collection Name: `orders`

### Document Structure

```javascript
{
  "_id": ObjectId("..."),           // MongoDB auto-generated ID
  "order_id": "ORD001",              // Custom order ID (optional, for business logic)
  "product": "Laptop Dell XPS 15",   // Product name/description
  "order_quantity": 2,               // Quantity ordered
  "email": "customer@example.com",  // Customer email address
  "order_date": ISODate("2026-01-04T10:30:00Z")  // Order date/time
}
```

### Indexes

```javascript
// Index on order_id for fast lookups
db.orders.createIndex({ "order_id": 1 }, { unique: true })

// Index on email for customer order queries
db.orders.createIndex({ "email": 1 })

// Index on order_date for date range queries
db.orders.createIndex({ "order_date": -1 })

// Compound index for email and date queries
db.orders.createIndex({ "email": 1, "order_date": -1 })

// Index on product for product-based queries
db.orders.createIndex({ "product": 1 })
```

## Design Rationale

### 1. Document Structure
- **`_id`**: MongoDB's default ObjectId (unique, indexed automatically)
- **`order_id`**: Optional custom ID for business logic (e.g., invoice number)
- **`product`**: Product name/description (string)
- **`order_quantity`**: Integer representing quantity ordered
- **`email`**: Customer email address (string)
- **`order_date`**: ISODate for proper date handling and queries

### 2. Index Strategy
- **Unique index on `order_id`**: Ensures no duplicate order IDs
- **Index on `email`**: Fast queries for customer order history
- **Index on `order_date`**: Optimizes date range queries and sorting
- **Compound index on `email` and `order_date`**: Efficient customer order history queries
- **Index on `product`**: Fast queries for product sales analysis

### 3. Data Types
- All numeric fields use `NumberInt()` for consistency
- Order date uses `ISODate()` for proper date handling
- Email stored as string with validation consideration

## MongoDB Commands

### Create Collection

```javascript
use digivo_orders;

// Collection is created automatically on first insert
```

### Insert Sample Documents

```javascript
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
  }
]);
```

### Create Indexes

```javascript
// Unique index on order_id
db.orders.createIndex(
  { "order_id": 1 }, 
  { unique: true, name: "idx_order_id", sparse: true }
);

// Index on email
db.orders.createIndex(
  { "email": 1 },
  { name: "idx_email" }
);

// Index on order_date
db.orders.createIndex(
  { "order_date": -1 },
  { name: "idx_order_date" }
);

// Compound index for email and date
db.orders.createIndex(
  { "email": 1, "order_date": -1 },
  { name: "idx_email_date" }
);

// Index on product
db.orders.createIndex(
  { "product": 1 },
  { name: "idx_product" }
);
```

### Query Examples

```javascript
// Find order by order_id
db.orders.findOne({ order_id: "ORD001" });

// Find all orders for a customer
db.orders.find({ email: "john.doe@example.com" });

// Find orders by date range
db.orders.find({
  order_date: {
    $gte: ISODate("2026-01-01"),
    $lte: ISODate("2026-01-31")
  }
});

// Find orders sorted by date (newest first)
db.orders.find().sort({ order_date: -1 });

// Find orders for a product
db.orders.find({ product: "Laptop Dell XPS 15" });
```

## Schema Validation (Optional)

For production, you can add schema validation:

```javascript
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
          description: "Order ID must be a string"
        }
      }
    }
  }
});
```

## Best Practices

1. **Use `order_id` for business logic**: While `_id` is unique, `order_id` provides human-readable identifiers
2. **ISODate for dates**: Use `ISODate()` or `new Date()` for proper date handling
3. **Index optimization**: Create indexes based on query patterns
4. **Data validation**: Use schema validation in production
5. **Email validation**: Consider regex pattern for email validation
6. **Naming conventions**: Use snake_case for field names (common in MongoDB)

## Notes

- MongoDB automatically creates `_id` field (ObjectId)
- `order_id` is optional but recommended for business use
- `order_date` should use ISODate for proper date queries
- Consider adding `status`, `total_price`, or `shipping_address` for real-world scenarios
- Email can be used to link orders to customers

