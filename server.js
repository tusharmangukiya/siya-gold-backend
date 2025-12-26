const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const { connectDB } = require('./config/database');
const swaggerSpec = require('./config/swagger');

// Import routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const categoryAdminRoutes = require('./routes/categoryRoutes');
const categoryUserRoutes = require('./routes/categoryUserRoutes');
const productAdminRoutes = require('./routes/productRoutes');
const productUserRoutes = require('./routes/productUserRoutes');
const blogAdminRoutes = require('./routes/blogRoutes');
const blogUserRoutes = require('./routes/blogUserRoutes');
const productReviewAdminRoutes = require('./routes/productReviewRoutes');
const productReviewUserRoutes = require('./routes/productReviewUserRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const orderAdminRoutes = require('./routes/orderAdminRoutes');
const path = require('path');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'JWL E-commerce API Documentation'
}));

// Health check route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'JWL E-commerce API is running!',
    version: '1.0.0'
  });
});

// API Routes
// Public user routes (no authentication required) - mount first
app.use('/api/user', categoryUserRoutes);
app.use('/api/user', productUserRoutes);
app.use('/api/user', blogUserRoutes);
app.use('/api/user', productReviewUserRoutes);
// Protected user routes (authentication required)
app.use('/api/user', userRoutes);
app.use('/api/user', cartRoutes);
app.use('/api/user', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', categoryAdminRoutes);
app.use('/api/admin', productAdminRoutes);
app.use('/api/admin', blogAdminRoutes);
app.use('/api/admin', productReviewAdminRoutes);
app.use('/api/admin', orderAdminRoutes);


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // Handle multer errors
  if (err instanceof require('multer').MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB per file.'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 10 files allowed.'
      });
    }
  }
  
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
    ...(process.env.NODE_ENV === 'development' && { error: err.stack })
  });
});

// Server configuration
const PORT = process.env.PORT || 3000;

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
      console.log(`📚 Swagger Docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;

