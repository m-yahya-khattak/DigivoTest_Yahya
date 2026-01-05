// MongoDB Schema and Indexes for Products Collection
// Run this in MongoDB shell: mongosh < schema.js
// Or copy-paste commands into MongoDB Compass

// Switch to database
use digivo_products;

// Create collection with schema validation (optional)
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
          description: "Product ID must be a string (optional)"
        }
      }
    }
  }
});

// Create indexes
print("Creating indexes...");

// Unique index on product_id
db.products.createIndex(
  { "product_id": 1 }, 
  { unique: true, name: "idx_product_id", sparse: true }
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

// Index on stock_quantity for low stock queries
db.products.createIndex(
  { "stock_quantity": 1 },
  { name: "idx_stock_quantity" }
);

print("Indexes created successfully!");

// Insert sample data
print("Inserting sample data...");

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
  },
  {
    product_id: "PROD004",
    product: "MacBook Pro M3",
    stock_quantity: 15,
    total_sold: 300
  },
  {
    product_id: "PROD005",
    product: "iPad Air 5th Gen",
    stock_quantity: 40,
    total_sold: 95
  }
]);

print("Sample data inserted successfully!");
print("Collection 'products' is ready to use.");

