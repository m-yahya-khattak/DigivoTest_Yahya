// Sample MongoDB Queries for Shopping Cart Collection
// Run these in MongoDB shell or MongoDB Compass

use digivo_cart;

// ============================================
// 1. Find all cart items
// ============================================
db.shopping_cart.find().pretty();

// ============================================
// 2. Find all items in a customer's cart
// ============================================
db.shopping_cart.find({ email: "john.doe@example.com" }).pretty();

// ============================================
// 3. Find cart items sorted by date added (newest first)
// ============================================
db.shopping_cart.find({ email: "john.doe@example.com" })
  .sort({ date_added_to_cart: -1 })
  .pretty();

// ============================================
// 4. Find cart items by date range
// ============================================
db.shopping_cart.find({
  date_added_to_cart: {
    $gte: ISODate("2026-01-04T00:00:00Z"),
    $lte: ISODate("2026-01-04T23:59:59Z")
  }
}).pretty();

// ============================================
// 5. Find old cart items (for cleanup - older than 30 days)
// ============================================
var thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

db.shopping_cart.find({
  date_added_to_cart: { $lt: thirtyDaysAgo }
}).pretty();

// ============================================
// 6. Find cart items for a specific product
// ============================================
db.shopping_cart.find({ product: "Laptop Dell XPS 15" }).pretty();

// ============================================
// 7. Count total items in a customer's cart
// ============================================
db.shopping_cart.countDocuments({ email: "john.doe@example.com" });

// ============================================
// 8. Get total quantity in a customer's cart
// ============================================
db.shopping_cart.aggregate([
  {
    $match: { email: "john.doe@example.com" }
  },
  {
    $group: {
      _id: "$email",
      total_items: { $sum: 1 },
      total_quantity: { $sum: "$order_quantity" }
    }
  }
]);

// ============================================
// 9. Add item to cart (with duplicate check)
// ============================================
// If product already exists for customer, update quantity
// Otherwise, insert new item
db.shopping_cart.updateOne(
  {
    email: "john.doe@example.com",
    product: "Laptop Dell XPS 15"
  },
  {
    $setOnInsert: {
      cart_item_id: "CART007",
      product: "Laptop Dell XPS 15",
      order_quantity: 1,
      email: "john.doe@example.com",
      date_added_to_cart: new Date()
    },
    $inc: { order_quantity: 1 }
  },
  { upsert: true }
);

// ============================================
// 10. Update cart item quantity
// ============================================
db.shopping_cart.updateOne(
  {
    email: "john.doe@example.com",
    product: "Laptop Dell XPS 15"
  },
  { $set: { order_quantity: 3 } }
);

// ============================================
// 11. Remove item from cart
// ============================================
db.shopping_cart.deleteOne({
  email: "john.doe@example.com",
  product: "iPhone 15 Pro"
});

// ============================================
// 12. Clear entire cart for a customer
// ============================================
db.shopping_cart.deleteMany({
  email: "john.doe@example.com"
});

// ============================================
// 13. Get cart summary for a customer
// ============================================
db.shopping_cart.aggregate([
  {
    $match: { email: "john.doe@example.com" }
  },
  {
    $group: {
      _id: "$email",
      total_items: { $sum: 1 },
      total_quantity: { $sum: "$order_quantity" },
      products: {
        $push: {
          product: "$product",
          quantity: "$order_quantity",
          added_date: "$date_added_to_cart"
        }
      }
    }
  }
]);

// ============================================
// 14. Find most popular products in carts
// ============================================
db.shopping_cart.aggregate([
  {
    $group: {
      _id: "$product",
      total_in_carts: { $sum: 1 },
      total_quantity: { $sum: "$order_quantity" },
      unique_customers: { $addToSet: "$email" }
    }
  },
  {
    $project: {
      product: "$_id",
      total_in_carts: 1,
      total_quantity: 1,
      customer_count: { $size: "$unique_customers" }
    }
  },
  {
    $sort: { total_in_carts: -1 }
  }
]);

// ============================================
// 15. Find customers with most items in cart
// ============================================
db.shopping_cart.aggregate([
  {
    $group: {
      _id: "$email",
      total_items: { $sum: 1 },
      total_quantity: { $sum: "$order_quantity" }
    }
  },
  {
    $sort: { total_items: -1 }
  },
  {
    $limit: 10
  }
]);

// ============================================
// 16. Find cart items added in last 7 days
// ============================================
var sevenDaysAgo = new Date();
sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

db.shopping_cart.find({
  date_added_to_cart: { $gte: sevenDaysAgo }
})
.sort({ date_added_to_cart: -1 })
.pretty();

// ============================================
// 17. Cleanup old cart items (older than 30 days)
// ============================================
var thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

// db.shopping_cart.deleteMany({
//   date_added_to_cart: { $lt: thirtyDaysAgo }
// });

// ============================================
// 18. Find cart items with quantity > 1
// ============================================
db.shopping_cart.find({ order_quantity: { $gt: 1 } }).pretty();

