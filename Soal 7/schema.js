// MongoDB Schema and Indexes for Orders Collection
// Run this in MongoDB shell: mongosh
// Or copy-paste commands into MongoDB Compass

// Switch to database
use digivo_orders;

// Create collection with schema validation (optional)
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
print("Creating indexes...");

// Unique index on order_id
db.orders.createIndex(
  { "order_id": 1 }, 
  { unique: true, name: "idx_order_id", sparse: true }
);

// Index on email for customer queries
db.orders.createIndex(
  { "email": 1 },
  { name: "idx_email" }
);

// Index on order_date for date queries
db.orders.createIndex(
  { "order_date": -1 },
  { name: "idx_order_date" }
);

// Compound index for email and date (customer order history)
db.orders.createIndex(
  { "email": 1, "order_date": -1 },
  { name: "idx_email_date" }
);

// Index on product for product-based queries
db.orders.createIndex(
  { "product": 1 },
  { name: "idx_product" }
);

print("Indexes created successfully!");

// Insert sample data
print("Inserting sample data...");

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

print("Sample data inserted successfully!");
print("Collection 'orders' is ready to use.");

