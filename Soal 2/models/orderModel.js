const db = require('../config/database');
const { generateUniqueCode } = require('../utils/uniqueCodeGenerator');

/**
 * Order Model - Handles order database operations
 */

/**
 * Create a new order
 * @param {Object} orderData - Order data
 * @param {number} orderData.produk_id - Product ID
 * @param {string} orderData.nama_produk - Product name
 * @param {number} orderData.harga - Price (default: 299000)
 * @param {string} orderData.status - Order status (default: 'pending')
 * @returns {Promise<Object>} Created order
 */
async function createOrder(orderData) {
  try {
    // Generate unique code
    const kode_unik = await generateUniqueCode();
    
    // Set default price if not provided
    const harga = orderData.harga || 299000;
    
    // Insert order
    const result = await db.query(
      `INSERT INTO \`order\` (produk_id, nama_produk, harga, kode_unik, status, tanggal)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        orderData.produk_id,
        orderData.nama_produk,
        harga,
        kode_unik,
        orderData.status || 'pending'
      ]
    );
    
    // Get the created order
    const orders = await db.query(
      'SELECT * FROM `order` WHERE id = ?',
      [result.insertId]
    );
    
    return orders[0];
  } catch (error) {
    console.error('Error creating order:', error.message);
    throw error;
  }
}

/**
 * Get all orders
 * @returns {Promise<Array>} Array of orders
 */
async function getAllOrders() {
  try {
    const orders = await db.query('SELECT * FROM `order` ORDER BY tanggal DESC');
    return orders;
  } catch (error) {
    console.error('Error getting orders:', error.message);
    throw error;
  }
}

/**
 * Get order by ID
 * @param {number} id - Order ID
 * @returns {Promise<Object>} Order object
 */
async function getOrderById(id) {
  try {
    const orders = await db.query('SELECT * FROM `order` WHERE id = ?', [id]);
    return orders[0] || null;
  } catch (error) {
    console.error('Error getting order:', error.message);
    throw error;
  }
}

/**
 * Get orders by unique code
 * @param {number} kode_unik - Unique code
 * @returns {Promise<Array>} Array of orders with that code
 */
async function getOrdersByCode(kode_unik) {
  try {
    const orders = await db.query(
      'SELECT * FROM `order` WHERE kode_unik = ? ORDER BY tanggal DESC',
      [kode_unik]
    );
    return orders;
  } catch (error) {
    console.error('Error getting orders by code:', error.message);
    throw error;
  }
}

/**
 * Get order statistics
 * @returns {Promise<Object>} Statistics object
 */
async function getOrderStatistics() {
  try {
    const totalOrders = await db.query('SELECT COUNT(*) as total FROM `order`');
    const usedCodes = await db.query(
      'SELECT COUNT(DISTINCT kode_unik) as used FROM `order` WHERE kode_unik IS NOT NULL'
    );
    const codeDistribution = await db.query(
      'SELECT kode_unik, COUNT(*) as count FROM `order` GROUP BY kode_unik ORDER BY kode_unik'
    );
    
    return {
      totalOrders: totalOrders[0]?.total || 0,
      usedCodes: usedCodes[0]?.used || 0,
      codeDistribution: codeDistribution || []
    };
  } catch (error) {
    console.error('Error getting statistics:', error.message);
    throw error;
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByCode,
  getOrderStatistics
};

