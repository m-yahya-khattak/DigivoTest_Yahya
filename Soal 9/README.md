# Soal 9: MongoDB Transaction Implementation - Checkout Process

## Description
Node.js implementation of MongoDB transactions for checkout process. Ensures atomic operations when processing checkout: reduce product stock, create order, and remove items from shopping cart.

## Requirements

### Scenario: When user performs checkout, several processes must be done in one transaction:

1. **Reduce product stock quantity** in Products collection
2. **Create Order** in Orders collection
3. **Remove product** from user's Shopping Cart

### Task:

- Implement MongoDB transaction to ensure that the three processes above are executed atomically (if one process fails, all changes must be rolled back)
- Use **MongoDB session** to manage the transaction
- All processes must be **Async** to avoid blocking processes

## Features

**MongoDB Transactions**
- All operations wrapped in a transaction
- Automatic rollback on failure
- Session-based transaction management

**Atomic Operations**
- Stock update
- Order creation
- Cart item removal
- All succeed or all fail

**Error Handling**
- Stock validation
- Product existence check
- Transaction rollback on errors

**Async/Await**
- Non-blocking operations
- Proper async error handling

## Project Structure

```
Soal 9/
├── config/
│   └── database.js          # MongoDB connection
├── services/
│   └── checkoutService.js   # Checkout transaction logic
├── checkout.js              # Main checkout script
├── test-checkout.js         # Test script
├── package.json
├── .env.example
└── README.md
```

## Setup

### 1. Install Dependencies

```powershell
cd "Soal 9"
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=digivo_ecommerce
```

### 3. Ensure MongoDB is Running

Make sure MongoDB is running and accessible at `mongodb://localhost:27017`

### 4. Ensure Collections Exist

Make sure you have created the collections from Questions 6, 7, and 8:
- `digivo_products.products` (Question 6)
- `digivo_orders.orders` (Question 7)
- `digivo_cart.shopping_cart` (Question 8)

## Usage

### Run Checkout

```powershell
node checkout.js
```

This will:
1. Connect to MongoDB
2. Process checkout for `john.doe@example.com`
3. Execute transaction (stock update, order creation, cart removal)
4. Display results

### Test Checkout

```powershell
node test-checkout.js
```

This will:
1. Setup test data
2. Process checkout
3. Verify results

## How It Works

### Transaction Flow

```javascript
1. Start MongoDB Session
   ↓
2. Get all items in customer's cart
   ↓
3. Validate stock for each product
   ↓
4. Update product stock (atomic)
   ↓
5. Create order (atomic)
   ↓
6. Remove items from cart (atomic)
   ↓
7. Commit transaction
   ↓
8. End session
```

### Error Handling

If any step fails:
- Transaction is aborted
- All changes are rolled back
- Error message is returned
- Database remains in consistent state

## Code Example

```javascript
const { processCheckout } = require('./services/checkoutService');

// Process checkout for a customer
const result = await processCheckout('customer@example.com');

if (result.success) {
  console.log('Checkout successful!');
  console.log(`Order ID: ${result.order_id}`);
} else {
  console.log('Checkout failed:', result.message);
}
```

## Transaction Details

### MongoDB Session

```javascript
const session = client.startSession();
session.startTransaction();

// All operations use { session }
await collection.updateOne(filter, update, { session });
await collection.insertOne(document, { session });
await collection.deleteMany(filter, { session });

// Commit or abort
await session.commitTransaction();
// or
await session.abortTransaction();

await session.endSession();
```

### Atomic Operations

All operations within the transaction:
- Use the same session
- Are atomic (all or nothing)
- Rollback automatically on error
- Maintain data consistency

## Error Scenarios

### 1. Empty Cart
```javascript
// Returns: { success: false, message: 'Cart is empty' }
```

### 2. Product Not Found
```javascript
// Returns: { success: false, message: 'Product "X" not found' }
```

### 3. Insufficient Stock
```javascript
// Returns: { success: false, message: 'Insufficient stock for "X". Available: 5, Requested: 10' }
```

### 4. Transaction Failure
```javascript
// Transaction aborted, all changes rolled back
// Returns: { success: false, message: 'Checkout failed' }
```

## Testing

### Manual Test

1. Add items to cart (Question 8)
2. Ensure products have stock (Question 6)
3. Run checkout:
   ```powershell
   node checkout.js
   ```
4. Verify:
   - Stock reduced in products collection
   - Order created in orders collection
   - Cart items removed from shopping_cart collection

### Automated Test

```powershell
node test-checkout.js
```

## Requirements Met

- MongoDB transaction implementation
- Atomic operations (all or nothing)
- Session-based transaction management
- Async/await (non-blocking)
- Stock reduction
- Order creation
- Cart item removal
- Error handling and rollback

## Notes

- **MongoDB Replica Set**: Transactions require a replica set or sharded cluster. For development, you can use a single-node replica set.
- **Collections**: The code assumes collections exist in separate databases (digivo_products, digivo_orders, digivo_cart) as created in Questions 6, 7, and 8.
- **Multi-document Transactions**: MongoDB transactions support operations across multiple collections and databases.

## Next Steps

After implementing:
1. Transaction implemented
2. Stock update working
3. Order creation working
4. Cart removal working
5. Error handling and rollback working

Implementation is complete and ready for use.

