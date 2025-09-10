const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { pool, initDatabase } = require('./src/config/database');


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Simple test route
app.get('/api', (req, res) => {
  res.json({ 
    message: '✅ Store Ratings API is working!',
    database: 'PostgreSQL connected'
  });
});

// Get all stores
app.get('/api/stores', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, 
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as rating_count
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id
      ORDER BY s.name
    `);
    
    res.json({ 
      success: true, 
      stores: result.rows 
    });
  } catch (error) {
    console.error('Error fetching stores:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
});