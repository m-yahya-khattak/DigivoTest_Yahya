require('dotenv').config();
const { MongoClient } = require('mongodb');

// MongoDB connection configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'digivo_ecommerce';

let client = null;
let db = null;

/**
 * Connect to MongoDB
 * @returns {Promise<MongoClient>} MongoDB client
 */
async function connect() {
  try {
    if (client && client.topology && client.topology.isConnected()) {
      return client;
    }

    client = new MongoClient(MONGODB_URI, {
      useUnifiedTopology: true,
    });

    await client.connect();
    db = client.db(DB_NAME);
    
    console.log('✅ Connected to MongoDB');
    return client;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw error;
  }
}

/**
 * Get database instance
 * @returns {Promise<Db>} Database instance
 */
async function getDatabase() {
  if (!db) {
    await connect();
  }
  return db;
}

/**
 * Get MongoDB client (for transactions)
 * @returns {Promise<MongoClient>} MongoDB client
 */
async function getClient() {
  if (!client) {
    await connect();
  }
  return client;
}

/**
 * Close MongoDB connection
 */
async function close() {
  if (client) {
    await client.close();
    console.log('✅ MongoDB connection closed');
  }
}

/**
 * Test database connection
 */
async function testConnection() {
  try {
    const client = await connect();
    await client.db(DB_NAME).admin().ping();
    console.log('✅ Database connection test successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection test failed:', error.message);
    return false;
  }
}

module.exports = {
  connect,
  getDatabase,
  getClient,
  close,
  testConnection,
  DB_NAME
};

