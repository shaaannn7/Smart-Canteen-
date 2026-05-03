/**
 * SMART CANTEEN BACKEND SERVER
 * Entry point for the Node.js / Express backend.
 * Handles API routes, MongoDB connection, and Socket.io real-time communication.
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');

// --- Route Imports ---
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const statusRoutes = require('./routes/statusRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const tableController = require('./controllers/tableController');
const asyncHandler = require('./middlewares/asyncHandler');

// --- Middleware Imports ---
const errorHandler = require('./middlewares/errorHandler');

// --- Configuration ---
const PORT = process.env.PORT || 3005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartcanteen';

// --- App & Socket.io Setup ---
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  // Allow all origins for development; in production, this should be restricted.
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// ─── Global Middleware ──────────────────────────────────────

app.use(cors());

// Body parsing with size limits to prevent abuse (DDoS / Memory exhaustion)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Serve uploaded images from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Socket.io Injection Middleware
 * This attaches the 'io' instance to the request object.
 * It allows our controllers to emit real-time events (like 'new_order')
 * without having to import the io instance everywhere.
 */
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ─── API Routes ─────────────────────────────────────────────

app.use('/api/menu', menuRoutes);         // Menu items, categories, and stock
app.use('/api/orders', orderRoutes);       // Order placement and history
app.use('/api/status', statusRoutes);       // Kitchen & Canteen status
app.use('/api/payment', paymentRoutes);     // Razorpay integration & verification

// Diagnostics endpoint
app.get('/api/diagnostics', (req, res) => {
  res.json({
    timestamp: new RegExp().toString(),
    status: 'ok',
    headers: req.headers,
    remoteAddress: req.socket.remoteAddress
  });
});

// Table occupancy tracking (mapped in the interactive UI)
app.get('/api/tables', asyncHandler(tableController.getTableStatuses));

// ─── Fallback & Informational Routes ────────────────────────

app.get('/admin', (req, res) => {
  res.status(404).json({ success: false, error: 'Admin frontend is served at http://localhost:3000/admin' });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Smart Canteen API',
    version: '1.0.0',
    status: 'running',
    endpoints: ['/api/menu', '/api/orders', '/api/status', '/api/payment']
  });
});

// Catch-all: any undefined route returns a clean 404 JSON response
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ─── Global Error Handler (must be LAST middleware) ─────────
// This catches all errors from controllers and other middlewares.
app.use(errorHandler);

// ─── Socket.io Connection Handling ──────────────────────────
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// ─── Process-Level Crash Prevention ─────────────────────────
// These prevent the server from crashing on unexpected errors.

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

// ─── Database Connection & Server Start ─────────────────────
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log(`✓ Connected to MongoDB at ${MONGO_URI}`);
    server.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch(err => {
    console.error('✗ MongoDB connection error:', err.message);
    process.exit(1);
  });
