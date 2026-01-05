# MongoDB Shopping Cart Collection - Design Documentation

## Overview

This document describes the MongoDB collection design for a shopping cart system. The collection stores cart items including product, quantity, customer email, and date added to cart.

## Collection Name

**`shopping_cart`**

## Document Structure

### Required Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `product` | String | Product name/description | "Laptop Dell XPS 15" |
| `order_quantity` | Integer | Quantity in cart | 2 |
| `email` | String | Customer email address | "john.doe@example.com" |
| `date_added_to_cart` | Date | When item was added | ISODate("2026-01-04T10:30:00Z") |

### Optional Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `_id` | ObjectId | MongoDB auto-generated unique ID | ObjectId("...") |
| `cart_item_id` | String | Custom cart item identifier | "CART001" |

### Sample Document

```json
{
  "_id": ObjectId("65a1b2c3d4e5f6a7b8c9d0e1"),
  "cart_item_id": "CART001",
  "product": "Laptop Dell XPS 15",
  "order_quantity": 2,
  "email": "john.doe@example.com",
  "date_added_to_cart": ISODate("2026-01-04T10:30:00Z")
}
```

## Indexes

### 1. Index on `email`

```javascript
db.shopping_cart.createIndex(
  { "email": 1 },
  { name: "idx_email" }
);
```

**Purpose:**
- Fast queries for customer cart retrieval
- Supports customer-specific operations

**Use Cases:**
- Get all items in customer's cart
- Clear customer's cart
- Customer cart summary

### 2. Index on `date_added_to_cart`

```javascript
db.shopping_cart.createIndex(
  { "date_added_to_cart": -1 },
  { name: "idx_date_added" }
);
```

**Purpose:**
- Optimizes cleanup queries (old cart items)
- Supports sorting by date added
- Efficient for cart expiration policies

**Use Cases:**
- Find old cart items for cleanup
- Sort cart items by date
- Cart expiration management

### 3. Compound Index on `email` and `date_added_to_cart`

```javascript
db.shopping_cart.createIndex(
  { "email": 1, "date_added_to_cart": -1 },
  { name: "idx_email_date" }
);
```

**Purpose:**
- Optimizes customer cart queries with date sorting
- Most efficient for customer cart retrieval

**Use Cases:**
- Customer cart sorted by date
- Recent items in customer's cart

### 4. Unique Compound Index on `email` and `product`

```javascript
db.shopping_cart.createIndex(
  { "email": 1, "product": 1 },
  { unique: true, name: "idx_email_product_unique" }
);
```

**Purpose:**
- **Prevents duplicate products per customer**
- When same product added again, update quantity instead
- Ensures one document per product per customer

**Use Cases:**
- Prevent duplicate products in cart
- Update quantity when product re-added
- Cart item management

### 5. Index on `product`

```javascript
db.shopping_cart.createIndex(
  { "product": 1 },
  { name: "idx_product" }
);
```

**Purpose:**
- Fast queries for product-based analysis
- Supports product popularity queries

**Use Cases:**
- Find all carts containing a product
- Product popularity in carts
- Product analytics

## Schema Validation

The collection uses MongoDB schema validation to ensure data integrity:

```javascript
{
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
```

**Validation Rules:**
- `product` must be a string
- `order_quantity` must be an integer >= 1
- `email` must be a string matching email pattern
- `date_added_to_cart` must be a date
- `cart_item_id` is optional but must be a string if provided

## Query Patterns

### 1. Get Customer Cart
```javascript
db.shopping_cart.find({ email: "john.doe@example.com" });
```
**Index Used:** `idx_email` or `idx_email_date`

### 2. Add Item to Cart (Upsert)
```javascript
db.shopping_cart.updateOne(
  { email: "...", product: "..." },
  { $inc: { order_quantity: 1 } },
  { upsert: true }
);
```
**Index Used:** `idx_email_product_unique`

### 3. Update Cart Quantity
```javascript
db.shopping_cart.updateOne(
  { email: "...", product: "..." },
  { $set: { order_quantity: 3 } }
);
```
**Index Used:** `idx_email_product_unique`

### 4. Remove Item from Cart
```javascript
db.shopping_cart.deleteOne({
  email: "...",
  product: "..."
});
```
**Index Used:** `idx_email_product_unique`

### 5. Cleanup Old Cart Items
```javascript
db.shopping_cart.deleteMany({
  date_added_to_cart: { $lt: thirtyDaysAgo }
});
```
**Index Used:** `idx_date_added`

## Best Practices

### 1. Unique Compound Index
The unique compound index on `email` + `product` is crucial:
- Prevents duplicate products per customer
- Use `upsert` to add/update items
- Update quantity instead of creating new document

```javascript
// Recommended - Upsert pattern
db.shopping_cart.updateOne(
  { email: "...", product: "..." },
  {
    $setOnInsert: { date_added_to_cart: new Date() },
    $inc: { order_quantity: 1 }
  },
  { upsert: true }
);

// Not recommended - Creates duplicates
db.shopping_cart.insertOne({
  email: "...",
  product: "...",
  order_quantity: 1
});
```

### 2. Date Handling
Always use `ISODate()` or `new Date()`:
```javascript
// Recommended
date_added_to_cart: ISODate("2026-01-04T10:30:00Z")

// Not recommended
date_added_to_cart: "2026-01-04"
```

### 3. Cart Cleanup
Regularly clean up old cart items:
```javascript
// Remove items older than 30 days
var thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
db.shopping_cart.deleteMany({
  date_added_to_cart: { $lt: thirtyDaysAgo }
});
```

### 4. Cart Operations
- **Add item**: Use upsert to update quantity if exists
- **Update quantity**: Direct update using email + product
- **Remove item**: Delete using email + product
- **Clear cart**: Delete all items for email

## Considerations

### Scalability
- Indexes improve read performance but slow down writes
- Consider sharding for very large collections
- Monitor index size and query performance

### Data Integrity
- Schema validation prevents invalid data
- Unique index prevents duplicate products per customer
- Use transactions for multi-document operations (checkout)

### Cart Lifecycle
1. **Add to cart**: Upsert with quantity increment
2. **Update quantity**: Direct update
3. **Remove from cart**: Delete item
4. **Checkout**: Move items to orders, delete from cart (Question 9)
5. **Cleanup**: Remove old abandoned carts

## Relationship with Other Collections

### Products Collection (Question 6)
- `shopping_cart.product` references `products.product` or `products.product_id`
- Useful for validating product availability
- Enables product information lookup

### Orders Collection (Question 7)
- Cart items become orders during checkout
- Orders created from cart items
- Cart cleared after successful checkout

### Transactions (Question 9)
- Cart checkout is part of transaction
- Stock updates happen during checkout
- Cart deletion happens during checkout
- All operations must be atomic

## Example Use Cases

1. **E-commerce Shopping Cart**
   - Add items to cart
   - Update quantities
   - Remove items
   - View cart contents

2. **Cart Management**
   - Customer cart retrieval
   - Cart cleanup (old items)
   - Cart expiration policies

3. **Analytics**
   - Popular products in carts
   - Cart abandonment analysis
   - Customer cart behavior

4. **Checkout Process**
   - Move cart items to orders
   - Update product stock
   - Clear cart after checkout

## Future Enhancements

- Add `updated_at` timestamp for cart item updates
- Add `expires_at` for cart expiration
- Add `session_id` for guest carts
- Add product price for cart total calculation
- Add cart total/amount field
- Add shipping address
- Add discount/coupon codes

