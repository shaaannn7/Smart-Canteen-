const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const { validateObjectId } = require('../middlewares/validate');
const orderController = require('../controllers/orderController');

// GET  /api/orders                    — List all orders (optional ?status= filter)
router.get('/', asyncHandler(orderController.getAllOrders));

// POST /api/orders                    — Create a new order
router.post('/', asyncHandler(orderController.createOrder));

// GET  /api/orders/table/:tableNumber — Get orders for a specific table
router.get('/table/:tableNumber', asyncHandler(orderController.getOrdersByTable));

// POST /api/orders/batch         — Fetch multiple specific orders
router.post('/batch', asyncHandler(orderController.getOrdersBatch));

// POST /api/orders/:id/status         — Update order status
router.post('/:id/status', validateObjectId, asyncHandler(orderController.updateOrderStatus));

module.exports = router;
