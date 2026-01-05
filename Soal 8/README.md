# Soal 8: MongoDB Database Design - Shopping Cart Collection

## Description
MongoDB collection design for a shopping cart table containing: id, product, order quantity, email, and date_added_to_cart.

## Requirements

- **id** - Cart item identifier
- **product** - Product information
- **order quantity** - Quantity in cart
- **email** - Customer email
- **date_added_to_cart** - Date when item was added

## MongoDB Collection Design

### Collection Name: `shopping_cart`

### Document Structure

```javascript
{
  "_id": ObjectId("..."),                    // MongoDB auto-generated ID
  "cart_item_id": "CART001",                 // Custom cart item ID (optional)
  "product": "Laptop Dell XPS 15",           // Product name/description
  "order_quantity": 2,                       // Quantity in cart
  "email": "john.doe@example.com",           // Customer email address
  "date_added_to_cart": ISODate("2026-01-04T10:30:00Z")  // When item was added
}
```

### Indexes

```javascript
// Index on email for customer cart queries
db.shopping_cart.createIndex({ "email": 1 })

// Index on date_added_to_cart for cleanup queries
db.shopping_cart.createIndex({ "date_added_to_cart": -1 })

// Compound index for email and date queries
db.shopping_cart.createIndex({ "email": 1, "date_added_to_cart": -1 })

// Compound index for email and product (prevent duplicates)
db.shopping_cart.createIndex({ "email": 1, "product": 1 }, { unique: true })

// Index on product for product-based queries
db.shopping_cart.createIndex({ "product": 1 })
```

## Design Rationale

### 1. Document Structure
- **`_id`**: MongoDB's default ObjectId (unique, indexed automatically)
- **`cart_item_id`**: Optional custom ID for business logic
- **`product`**: Product name/description (string)
- **`order_quantity`**: Integer representing quantity in cart
- **`email`**: Customer email address (string)
- **`date_added_to_cart`**: ISODate for proper date handling and cleanup

### 2. Index Strategy
- **Index on `email`**: Fast queries for customer cart retrieval
- **Index on `date_added_to_cart`**: Optimizes cleanup queries (old cart items)
- **Compound index on `email` and `date_added_to_cart`**: Efficient customer cart queries
- **Unique compound index on `email` and `product`**: Prevents duplicate products per customer
- **Index on `product`**: Fast queries for product-based analysis

### 3. Data Types
- All numeric fields use `NumberInt()` for consistency
- Date uses `ISODate()` for proper date handling
- Email stored as string with validation consideration

## MongoDB Commands

### Create Collection

```javascript
use digivo_cart;

// Collection is created automatically on first insert
```

### Insert Sample Documents

```javascript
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
  }
]);
```

### Create Indexes

```javascript
// Index on email
db.shopping_cart.createIndex(
  { "email": 1 },
  { name: "idx_email" }
);

// Index on date_added_to_cart
db.shopping_cart.createIndex(
  { "date_added_to_cart": -1 },
  { name: "idx_date_added" }
);

// Compound index for email and date
db.shopping_cart.createIndex(
  { "email": 1, "date_added_to_cart": -1 },
  { name: "idx_email_date" }
);

// Unique compound index to prevent duplicate products per customer
db.shopping_cart.createIndex(
  { "email": 1, "product": 1 },
  { unique: true, name: "idx_email_product_unique" }
);

// Index on product
db.shopping_cart.createIndex(
  { "product": 1 },
  { name: "idx_product" }
);
```

### Query Examples

```javascript
// Find all items in a customer's cart
db.shopping_cart.find({ email: "john.doe@example.com" });

// Find cart items by date range
db.shopping_cart.find({
  date_added_to_cart: {
    $gte: ISODate("2026-01-01"),
    $lte: ISODate("2026-01-31")
  }
});

// Find old cart items (for cleanup)
db.shopping_cart.find({
  date_added_to_cart: { $lt: ISODate("2026-01-01") }
});

// Update cart quantity
db.shopping_cart.updateOne(
  { email: "john.doe@example.com", product: "Laptop Dell XPS 15" },
  { $set: { order_quantity: 3 } }
);
```

## Schema Validation (Optional)

For production, you can add schema validation:

```javascript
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
```

## Best Practices

1. **Use `cart_item_id` for business logic**: While `_id` is unique, `cart_item_id` provides human-readable identifiers
2. **ISODate for dates**: Use `ISODate()` or `new Date()` for proper date handling
3. **Unique compound index**: Prevents duplicate products per customer (update quantity instead)
4. **Index optimization**: Create indexes based on query patterns
5. **Data validation**: Use schema validation in production
6. **Cart cleanup**: Regularly remove old cart items (e.g., > 30 days)
7. **Naming conventions**: Use snake_case for field names (common in MongoDB)

## Notes

- MongoDB automatically creates `_id` field (ObjectId)
- `cart_item_id` is optional but recommended for business use
- `date_added_to_cart` should use ISODate for proper date queries
- Unique compound index on `email` + `product` prevents duplicate products per customer
- When adding same product again, update quantity instead of creating new document
- Consider adding `updated_at` timestamp for cart item updates
- Cart items are typically removed after checkout (Question 9)

