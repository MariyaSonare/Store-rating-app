const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Create connection pool
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err);
});

// Initialize database tables
const initDatabase = async () => {
  try {
    console.log('🔄 Creating database tables...');
    
    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Stores table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS stores (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        address VARCHAR(255),
        city VARCHAR(100),
        state VARCHAR(50),
        zip_code VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ratings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        store_id INTEGER REFERENCES stores(id) ON DELETE CASCADE,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, store_id)
      )
    `);

    console.log('✅ Database tables created successfully');
    
    // Insert sample data
    await seedSampleData();
    
  } catch (error) {
    console.error('❌ Error creating tables:', error);
  }
};

// Add sample data
const seedSampleData = async () => {
  try {
    // Check if stores already exist
    const result = await pool.query('SELECT COUNT(*) FROM stores');
    const storeCount = parseInt(result.rows[0].count);
    
    if (storeCount === 0) {
      console.log('🔄 Adding sample stores...');
      
      const sampleStores = [
        {name: "Joe's Coffee Shop", description: "A cozy coffee shop with great espresso and pastries.", category: "Cafe", address: "123 Main St", city: "Anytown", state: "CA", zip_code: "12345"},
        {name: "Fresh Market Grocery", description: "Local grocery store with fresh produce and organic options.", category: "Grocery", address: "456 Oak Ave", city: "Anytown", state: "CA", zip_code: "12345"},
        {name: "Tech Gadgets Store", description: "The latest electronics and tech accessories.", category: "Retail", address: "789 Tech Blvd", city: "Anytown", state: "CA", zip_code: "12345"},
        {name: "Book Nook", description: "Independent bookstore with a great selection of fiction and non-fiction.", category: "Retail", address: "321 Book Lane", city: "Anytown", state: "CA", zip_code: "12345"},
        {name: "Green Thumb Nursery", description: "Plants, flowers, and gardening supplies for your home garden.", category: "Garden", address: "654 Plant St", city: "Anytown", state: "CA", zip_code: "12345"}
      ];

      for (const store of sampleStores) {
        await pool.query(
          `INSERT INTO stores (name, description, category, address, city, state, zip_code) 
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [store.name, store.description, store.category, store.address, store.city, store.state, store.zip_code]
        );
      }

      console.log('✅ Sample stores added successfully');

      // Add sample ratings
      console.log('🔄 Adding sample ratings...');
      
      // First get the store IDs that were just inserted
      const storesResult = await pool.query('SELECT id FROM stores ORDER BY id');
      const storeIds = storesResult.rows.map(row => row.id);

      // Create a test user for ratings
      const hashedPassword = await bcrypt.hash('password123', 12);
      const userResult = await pool.query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
        ['Test User', 'test@example.com', hashedPassword]
      );
      const userId = userResult.rows[0].id;

      // Add sample ratings
      const sampleRatings = [
        {storeId: storeIds[0], userId, rating: 5, comment: 'Excellent coffee and atmosphere!'},
        {storeId: storeIds[0], userId, rating: 4, comment: 'Great place but a bit crowded sometimes'},
        {storeId: storeIds[1], userId, rating: 5, comment: 'Fresh produce and friendly staff'},
        {storeId: storeIds[2], userId, rating: 4, comment: 'Good selection of gadgets'},
        {storeId: storeIds[3], userId, rating: 5, comment: 'Love this bookstore! Great collection'},
        {storeId: storeIds[4], userId, rating: 4, comment: 'Healthy plants and helpful advice'}
      ];

      for (const rating of sampleRatings) {
        await pool.query(
            `INSERT INTO ratings (store_id, user_id, rating, comment) 
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (user_id, store_id) DO NOTHING`,
            [rating.storeId, rating.userId, rating.rating, rating.comment]
);

      }

      console.log('✅ Sample ratings added successfully');
    }
  } catch (error) {
    console.error('❌ Error adding sample data:', error);
  }
};

module.exports = {
  pool,
  initDatabase
};