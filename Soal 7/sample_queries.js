// Sample MongoDB Queries for Orders Collection
// Run these in MongoDB shell or MongoDB Compass

use digivo_orders;

// ============================================
// 1. Find all orders
// ============================================
db.orders.find().pretty();

// ============================================
// 2. Find order by order_id
// ============================================
db.orders.findOne({ order_id: "ORD001" });

// ============================================
// 3. Find all orders for a customer (by email)
// ============================================
db.orders.find({ email: "john.doe@example.com" }).pretty();

// ============================================
// 4. Find orders by date range
// ============================================
db.orders.find({
  order_date: {
    $gte: ISODate("2026-01-04T00:00:00Z"),
    $lte: ISODate("2026-01-04T23:59:59Z")
  }
}).pretty();

// ============================================
// 5. Find orders sorted by date (newest first)
// ============================================
db.orders.find()
  .sort({ order_date: -1 })
  .pretty();

// ============================================
// 6. Find orders for a specific product
// ============================================
db.orders.find({ product: "Laptop Dell XPS 15" }).pretty();

// ============================================
// 7. Find customer order history (sorted by date)
// ============================================
db.orders.find({ email: "john.doe@example.com" })
  .sort({ order_date: -1 })
  .pretty();

// ============================================
// 8. Count total orders
// ============================================
db.orders.countDocuments();

// ============================================
// 9. Count orders for a customer
// ============================================
db.orders.countDocuments({ email: "john.doe@example.com" });

// ============================================
// 10. Get total quantity ordered for a product
// ============================================
db.orders.aggregate([
  {
    $match: { product: "Laptop Dell XPS 15" }
  },
  {
    $group: {
      _id: "$product",
      total_quantity: { $sum: "$order_quantity" },
      order_count: { $sum: 1 }
    }
  }
]);

// ============================================
// 11. Get customer order summary
// ============================================
db.orders.aggregate([
  {
    $match: { email: "john.doe@example.com" }
  },
  {
    $group: {
      _id: "$email",
      total_orders: { $sum: 1 },
      total_quantity: { $sum: "$order_quantity" },
      products: { $addToSet: "$product" }
    }
  }
]);

// ============================================
// 12. Find orders with quantity greater than 2
// ============================================
db.orders.find({ order_quantity: { $gt: 2 } }).pretty();

// ============================================
// 13. Get orders by date (today's orders)
// ============================================
var today = new Date();
today.setHours(0, 0, 0, 0);
var tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);

db.orders.find({
  order_date: {
    $gte: today,
    $lt: tomorrow
  }
}).pretty();

// ============================================
// 14. Get top customers by order count
// ============================================
db.orders.aggregate([
  {
    $group: {
      _id: "$email",
      order_count: { $sum: 1 },
      total_quantity: { $sum: "$order_quantity" }
    }
  },
  {
    $sort: { order_count: -1 }
  },
  {
    $limit: 10
  }
]);

// ============================================
// 15. Get product sales summary
// ============================================
db.orders.aggregate([
  {
    $group: {
      _id: "$product",
      total_orders: { $sum: 1 },
      total_quantity_sold: { $sum: "$order_quantity" },
      unique_customers: { $addToSet: "$email" }
    }
  },
  {
    $project: {
      product: "$_id",
      total_orders: 1,
      total_quantity_sold: 1,
      customer_count: { $size: "$unique_customers" }
    }
  },
  {
    $sort: { total_quantity_sold: -1 }
  }
]);

// ============================================
// 16. Find orders in last 7 days
// ============================================
var sevenDaysAgo = new Date();
sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

db.orders.find({
  order_date: { $gte: sevenDaysAgo }
})
.sort({ order_date: -1 })
.pretty();

// ============================================
// 17. Update order quantity
// ============================================
db.orders.updateOne(
  { order_id: "ORD001" },
  { $set: { order_quantity: 3 } }
);

// ============================================
// 18. Delete an order
// ============================================
// db.orders.deleteOne({ order_id: "ORD001" });

