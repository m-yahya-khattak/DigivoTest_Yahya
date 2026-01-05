// Sample MongoDB Queries for Products Collection
// Run these in MongoDB shell or MongoDB Compass

use digivo_products;

// ============================================
// 1. Find all products
// ============================================
db.products.find().pretty();

// ============================================
// 2. Find product by product_id
// ============================================
db.products.findOne({ product_id: "PROD001" });

// ============================================
// 3. Find products with low stock (less than 20)
// ============================================
db.products.find({ stock_quantity: { $lt: 20 } }).pretty();

// ============================================
// 4. Find top-selling products (sorted by total_sold)
// ============================================
db.products.find()
  .sort({ total_sold: -1 })
  .limit(10)
  .pretty();

// ============================================
// 5. Search products by name (text search)
// ============================================
db.products.find({ $text: { $search: "Laptop" } }).pretty();

// ============================================
// 6. Find products with stock between 20 and 50
// ============================================
db.products.find({
  stock_quantity: { $gte: 20, $lte: 50 }
}).pretty();

// ============================================
// 7. Count total products
// ============================================
db.products.countDocuments();

// ============================================
// 8. Get total stock quantity across all products
// ============================================
db.products.aggregate([
  {
    $group: {
      _id: null,
      total_stock: { $sum: "$stock_quantity" },
      total_sold_all: { $sum: "$total_sold" }
    }
  }
]);

// ============================================
// 9. Update stock quantity (decrease by 1)
// ============================================
db.products.updateOne(
  { product_id: "PROD001" },
  { $inc: { stock_quantity: -1 } }
);

// ============================================
// 10. Update stock and total sold (atomic operation)
// ============================================
db.products.updateOne(
  { product_id: "PROD001" },
  { 
    $inc: { 
      stock_quantity: -1, 
      total_sold: 1 
    } 
  }
);

// ============================================
// 11. Find products with zero stock
// ============================================
db.products.find({ stock_quantity: 0 }).pretty();

// ============================================
// 12. Find products sorted by stock (ascending)
// ============================================
db.products.find()
  .sort({ stock_quantity: 1 })
  .pretty();

// ============================================
// 13. Get products with highest total sold
// ============================================
db.products.find()
  .sort({ total_sold: -1 })
  .limit(5)
  .pretty();

// ============================================
// 14. Update product name
// ============================================
db.products.updateOne(
  { product_id: "PROD001" },
  { $set: { product: "Laptop Dell XPS 15 (Updated)" } }
);

// ============================================
// 15. Delete a product
// ============================================
// db.products.deleteOne({ product_id: "PROD001" });

// ============================================
// 16. Get product statistics
// ============================================
db.products.aggregate([
  {
    $group: {
      _id: null,
      total_products: { $sum: 1 },
      total_stock: { $sum: "$stock_quantity" },
      total_sold: { $sum: "$total_sold" },
      avg_stock: { $avg: "$stock_quantity" },
      avg_sold: { $avg: "$total_sold" },
      min_stock: { $min: "$stock_quantity" },
      max_stock: { $max: "$stock_quantity" }
    }
  }
]);

