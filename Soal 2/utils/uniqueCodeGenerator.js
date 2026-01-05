const db = require('../config/database');

/**
 * Generate a unique code between 1 and 10
 * Ensures no duplicate codes at generation time
 * When all 10 codes are in use, reuses codes from oldest orders (FIFO)
 * 
 * @returns {Promise<number>} Unique code between 1 and 10
 */
async function generateUniqueCode() {
  const connection = await db.getConnection();
  
  try {
    // Start transaction to ensure atomicity
    await connection.beginTransaction();
    
    // Get all currently used codes with FOR UPDATE lock
    // This prevents other transactions from reading/modifying codes during this transaction
    const [usedCodesResult] = await connection.execute(
      'SELECT kode_unik FROM `order` WHERE kode_unik IS NOT NULL FOR UPDATE'
    );
    const usedCodes = usedCodesResult;
    
    const usedCodeSet = new Set(usedCodes.map(row => row.kode_unik));
    
    // Find available codes (1-10)
    const availableCodes = [];
    for (let i = 1; i <= 10; i++) {
      if (!usedCodeSet.has(i)) {
        availableCodes.push(i);
      }
    }
    
    // Select a code from available codes
    let selectedCode;
    
    if (availableCodes.length > 0) {
      // Use a random available code for better distribution
      selectedCode = availableCodes[Math.floor(Math.random() * availableCodes.length)];
    } else {
      // All codes 1-10 are currently in use
      // For 50+ orders, we need to reuse codes
      // Strategy: Find the least recently used code (code with oldest order)
      // FOR UPDATE ensures we lock the row during transaction
      const [oldestOrderResult] = await connection.execute(
        'SELECT kode_unik FROM `order` ORDER BY tanggal ASC LIMIT 1 FOR UPDATE'
      );
      
      if (oldestOrderResult.length > 0) {
        // Reuse the code from the oldest order
        // This ensures codes are reused fairly (FIFO approach)
        selectedCode = oldestOrderResult[0].kode_unik;
      } else {
        // Fallback: random code (shouldn't happen)
        selectedCode = Math.floor(Math.random() * 10) + 1;
      }
    }
    
    await connection.commit();
    return selectedCode;
    
  } catch (error) {
    await connection.rollback();
    console.error('Error generating unique code:', error.message);
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Check if a code is available
 * @param {number} code - Code to check (1-10)
 * @returns {Promise<boolean>} True if available, false if in use
 */
async function isCodeAvailable(code) {
  if (code < 1 || code > 10) {
    return false;
  }
  
  try {
    const [results] = await db.query(
      'SELECT COUNT(*) as count FROM `order` WHERE kode_unik = ?',
      [code]
    );
    return results[0].count === 0;
  } catch (error) {
    console.error('Error checking code availability:', error.message);
    throw error;
  }
}

/**
 * Get all used codes
 * @returns {Promise<Array<number>>} Array of used codes
 */
async function getUsedCodes() {
  try {
    const results = await db.query(
      'SELECT DISTINCT kode_unik FROM `order` WHERE kode_unik IS NOT NULL ORDER BY kode_unik'
    );
    return results.map(row => row.kode_unik);
  } catch (error) {
    console.error('Error getting used codes:', error.message);
    throw error;
  }
}

module.exports = {
  generateUniqueCode,
  isCodeAvailable,
  getUsedCodes
};

