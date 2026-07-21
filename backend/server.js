const express = require('express');
const cors = require('cors');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const instructorRoutes = require('./routes/instructorRoutes');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with credentials support
app.use(cors({
  origin: '*', // We can restrict this to the frontend URL when deploying
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parsers for incoming request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Root Route & Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SecureExam Backend API is running.',
    timestamp: new Date()
  });
});

// Register Authentication Routes
app.use('/api/auth', authRoutes);

// Register Instructor Routes
app.use('/api/instructor', instructorRoutes);

// Register Student Routes
app.use('/api/student', studentRoutes);

// Handle unknown API endpoints (404)
app.use((req, res, next) => {
  const error = new Error(`Endpoint not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
});

// Register Global Error Handling Middleware
app.use(errorHandler);

// Start server and verify db connection
const startServer = async () => {
  const isConnected = await testConnection();
  if (!isConnected) {
    console.error('CRITICAL: Database connection could not be established. Exiting server startup.');
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`Server started in ${process.env.NODE_ENV || 'production'} mode on port ${PORT}`);
  });
};

startServer();

module.exports = app;
