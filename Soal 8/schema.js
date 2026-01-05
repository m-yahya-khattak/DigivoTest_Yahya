// MongoDB Schema and Indexes for Shopping Cart Collection
// Run this in MongoDB shell: mongosh
// Or copy-paste commands into MongoDB Compass

// Switch to database
use digivo_cart;

// Create collection with schema validation (optional)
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
print("Creating indexes...");

// Index on email for customer cart queries
db.shopping_cart.createIndex(
  { "email": 1 },
  { name: "idx_email" }
);

// Index on date_added_to_cart for cleanup queries
db.shopping_cart.createIndex(
  { "date_added_to_cart": -1 },
  { name: "idx_date_added" }
);

// Compound index for email and date (customer cart queries)
db.shopping_cart.createIndex(
  { "email": 1, "date_added_to_cart": -1 },
  { name: "idx_email_date" }
);

// Unique compound index to prevent duplicate products per customer
// If same product added again, update quantity instead
db.shopping_cart.createIndex(
  { "email": 1, "product": 1 },
  { unique: true, name: "idx_email_product_unique" }
);

// Index on product for product-based queries
db.shopping_cart.createIndex(
  { "product": 1 },
  { name: "idx_product" }
);

print("Indexes created successfully!");

// Insert sample data
print("Inserting sample data...");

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

print("Sample data inserted successfully!");
print("Collection 'shopping_cart' is ready to use.");

