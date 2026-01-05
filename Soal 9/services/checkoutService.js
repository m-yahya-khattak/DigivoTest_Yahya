const { getClient, DB_NAME } = require('../config/database');

/**
 * Checkout Service
 * Implements MongoDB transaction for checkout process
 * 
 * Process:
 * 1. Reduce product stock quantity in Products collection
 * 2. Create Order in Orders collection
 * 3. Remove product from user's Shopping Cart
 * 
 * All operations are atomic (if one fails, all rollback)
 */

/**
 * Process checkout for a customer
 * @param {string} email - Customer email
 * @returns {Promise<Object>} Checkout result
 */
async function processCheckout(email) {
  const client = await getClient();
  const session = client.startSession();

  try {
    // Start transaction
    session.startTransaction();

    // Access collections from different databases
    const productsDb = client.db('digivo_products');
    const ordersDb = client.db('digivo_orders');
    const cartDb = client.db('digivo_cart');
    
    const productsCollection = productsDb.collection('products');
    const ordersCollection = ordersDb.collection('orders');
    const shoppingCartCollection = cartDb.collection('shopping_cart');

    // Step 1: Get all items in customer's cart
    const cartItems = await shoppingCartCollection.find(
      { email: email },
      { session }
    ).toArray();

    if (cartItems.length === 0) {
      throw new Error('Cart is empty');
    }

    const orderItems = [];
    const stockUpdates = [];
    const cartItemIds = [];

    // Step 2: Batch validate stock - fetch all products at once
    const productNames = [...new Set(cartItems.map(item => item.product))];
    const products = await productsCollection.find(
      { product: { $in: productNames } },
      { session }
    ).toArray();

    // Create product map for fast lookup
    const productMap = new Map();
    products.forEach(product => {
      productMap.set(product.product, product);
    });

    // Validate all products and prepare updates
    for (const cartItem of cartItems) {
      const product = productMap.get(cartItem.product);

      if (!product) {
        throw new Error(`Product "${cartItem.product}" not found`);
      }

      if (product.stock_quantity < cartItem.order_quantity) {
        throw new Error(
          `Insufficient stock for "${cartItem.product}". ` +
          `Available: ${product.stock_quantity}, Requested: ${cartItem.order_quantity}`
        );
      }

      // Prepare stock update
      stockUpdates.push({
        filter: { product: cartItem.product },
        update: { $inc: { stock_quantity: -cartItem.order_quantity, total_sold: cartItem.order_quantity } }
      });

      // Prepare order item
      orderItems.push({
        product: cartItem.product,
        order_quantity: cartItem.order_quantity
      });

      // Track cart item for deletion
      cartItemIds.push(cartItem._id);
    }

    // Step 3: Update product stock (atomic)
    for (const stockUpdate of stockUpdates) {
      const result = await productsCollection.updateOne(
        stockUpdate.filter,
        stockUpdate.update,
        { session }
      );

      if (result.modifiedCount === 0) {
        throw new Error(`Failed to update stock for product`);
      }
    }

    // Step 4: Create order (atomic)
    const order = {
      order_id: `ORD${Date.now()}`,
      email: email,
      items: orderItems,
      order_date: new Date(),
      status: 'confirmed'
    };

    const orderResult = await ordersCollection.insertOne(order, { session });

    if (!orderResult.insertedId) {
      throw new Error('Failed to create order');
    }

    // Step 5: Remove items from shopping cart (atomic)
    const deleteResult = await shoppingCartCollection.deleteMany(
      { email: email },
      { session }
    );

    // Commit transaction
    await session.commitTransaction();

    return {
      success: true,
      message: 'Checkout completed successfully',
      order_id: order.order_id,
      order_items: orderItems.length,
      cart_items_removed: deleteResult.deletedCount,
      order: {
        _id: orderResult.insertedId,
        ...order
      }
    };

  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    
    return {
      success: false,
      message: error.message || 'Checkout failed',
      error: error.message
    };
  } finally {
    // End session
    await session.endSession();
  }
}

/**
 * Process checkout for a single product (simplified version)
 * @param {string} email - Customer email
 * @param {string} product - Product name
 * @param {number} quantity - Order quantity
 * @returns {Promise<Object>} Checkout result
 */
async function processSingleItemCheckout(email, product, quantity) {
  const client = await getClient();
  const session = client.startSession();

  try {
    // Start transaction
    session.startTransaction();

    // Access collections from different databases
    const productsDb = client.db('digivo_products');
    const ordersDb = client.db('digivo_orders');
    const cartDb = client.db('digivo_cart');
    
    const productsCollection = productsDb.collection('products');
    const ordersCollection = ordersDb.collection('orders');
    const shoppingCartCollection = cartDb.collection('shopping_cart');

    // Step 1: Check product stock
    const productDoc = await productsCollection.findOne(
      { product: product },
      { session }
    );

    if (!productDoc) {
      throw new Error(`Product "${product}" not found`);
    }

    if (productDoc.stock_quantity < quantity) {
      throw new Error(
        `Insufficient stock. Available: ${productDoc.stock_quantity}, Requested: ${quantity}`
      );
    }

    // Step 2: Reduce product stock
    const stockUpdate = await productsCollection.updateOne(
      { product: product },
      { $inc: { stock_quantity: -quantity, total_sold: quantity } },
      { session }
    );

    if (stockUpdate.modifiedCount === 0) {
      throw new Error('Failed to update product stock');
    }

    // Step 3: Create order
    const order = {
      order_id: `ORD${Date.now()}`,
      email: email,
      product: product,
      order_quantity: quantity,
      order_date: new Date(),
      status: 'confirmed'
    };

    const orderResult = await ordersCollection.insertOne(order, { session });

    if (!orderResult.insertedId) {
      throw new Error('Failed to create order');
    }

    // Step 4: Remove from shopping cart
    const deleteResult = await shoppingCartCollection.deleteOne(
      { email: email, product: product },
      { session }
    );

    // Commit transaction
    await session.commitTransaction();

    return {
      success: true,
      message: 'Checkout completed successfully',
      order_id: order.order_id,
      order: {
        _id: orderResult.insertedId,
        ...order
      },
      cart_item_removed: deleteResult.deletedCount
    };

  } catch (error) {
    // Abort transaction on error
    await session.abortTransaction();
    
    return {
      success: false,
      message: error.message || 'Checkout failed',
      error: error.message
    };
  } finally {
    // End session
    await session.endSession();
  }
}

module.exports = {
  processCheckout,
  processSingleItemCheckout
};

