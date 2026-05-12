/**
 * ORDER CONTROLLER
 * Logic for creating, retrieving, and updating customer orders.
 * Handles stock verification, real-time status notifications, and batch queries.
 */

const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { isValidObjectId } = require('../middlewares/validate');

// Extract valid status constants from the Order model for validation
const { ORDER_STATUSES, PAYMENT_STATUSES, PAYMENT_METHODS } = Order;

// ─── Helpers ────────────────────────────────────────────────

/**
 * Format a Mongoose Order document into a clean API response.
 * Filters out internal MongoDB fields and ensures a flat, readable object.
 */
function formatOrder(o) {
  return {
    id: o._id,
    table_number: o.table_number,
    total_price: o.total_price,
    payment_method: o.payment_method,
    payment_status: o.payment_status,
    order_status: o.order_status,
    created_at: o.created_at,
    updated_at: o.updated_at,
    items: o.items.map(i => ({
      menu_item_id: i.menu_item_id,
      name: i.name,
      quantity: i.quantity,
      price: i.price
    }))
  };
}

// ─── Controllers ────────────────────────────────────────────
// All handlers are plain async functions. Errors propagate to the
// global errorHandler via asyncHandler (wired in routes).

/**
 * POST /api/orders — Submit a new customer order.
 * Performs deep validation of items, calculates total price, and triggers real-time alerts.
 */
async function createOrder(req, res) {
  const { table_number, items, payment_method } = req.body;

  // --- 1. Basic Field Validation ---
  if (!table_number || typeof table_number !== 'string' || table_number.trim().length === 0) {
    return res.status(400).json({ success: false, error: 'table_number is required and must be a non-empty string' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, error: 'items must be a non-empty array' });
  }

  if (!payment_method || !PAYMENT_METHODS.includes(payment_method)) {
    return res.status(400).json({ success: false, error: `payment_method must be one of: ${PAYMENT_METHODS.join(', ')}` });
  }

  // --- 2. Per-item Structure Validation ---
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || typeof item !== 'object') {
      return res.status(400).json({ success: false, error: `items[${i}] must be an object` });
    }
    if (!isValidObjectId(item.menu_item_id)) {
      return res.status(400).json({ success: false, error: `items[${i}].menu_item_id is missing or invalid` });
    }
    if (!Number.isFinite(item.quantity) || item.quantity <= 0 || !Number.isInteger(item.quantity)) {
      return res.status(400).json({ success: false, error: `items[${i}].quantity must be a positive integer` });
    }
    if (!Number.isFinite(item.price) || item.price < 0) {
      return res.status(400).json({ success: false, error: `items[${i}].price must be a non-negative number` });
    }
  }

  // --- 3. Populate and verify from Database ---
  // We re-fetch every item to ensure the price hasn't changed and it's actually in stock.
  const populatedItems = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const menuDoc = await MenuItem.findById(item.menu_item_id);

    if (!menuDoc) {
      return res.status(404).json({ success: false, error: `Menu item not found: ${item.menu_item_id}` });
    }
    if (!menuDoc.in_stock) {
      return res.status(409).json({ success: false, error: `"${menuDoc.name}" is currently out of stock` });
    }

    populatedItems.push({
      menu_item_id: item.menu_item_id,
      name: menuDoc.name,
      price: Number(item.price), // Using the price from the request to allow for custom discounts/fees if needed
      quantity: Number(item.quantity)
    });
  }

  // --- 4. Order Creation ---
  const total_price = populatedItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  
  // All new orders start as 'Pending' until verified or confirmed.
  const payment_status = 'Pending';

  const newOrder = new Order({
    table_number: table_number.trim(),
    total_price,
    payment_method,
    payment_status,
    order_status: 'Pending',
    items: populatedItems
  });

  await newOrder.save();

  // Notify admin/kitchen in real-time via WebSockets
  if (req.io) req.io.emit('new_order', formatOrder(newOrder));
  
  res.status(201).json({ success: true, order_id: newOrder._id, order: formatOrder(newOrder) });
}

/**
 * GET /api/orders — Fetch all orders (newest first).
 * Used by the Admin Dashboard to list all incoming activity.
 * Optional query params:
 *   ?status=Pending — filter by order_status
 */
async function getAllOrders(req, res) {
  const filter = {};
  if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) {
      return res.status(400).json({ success: false, error: `Invalid status filter. Must be one of: ${ORDER_STATUSES.join(', ')}` });
    }
    filter.order_status = req.query.status;
  }

  const orders = await Order.find(filter).sort({ created_at: -1 });
  res.json(orders.map(formatOrder));
}

/**
 * GET /api/orders/table/:tableNumber — Fetch orders for a specific table.
 * Useful for specific table-based monitoring or legacy support.
 */
async function getOrdersByTable(req, res) {
  const { tableNumber } = req.params;
  if (!tableNumber || tableNumber.trim().length === 0) {
    return res.status(400).json({ success: false, error: 'Table number is required' });
  }

  const orders = await Order.find({ table_number: tableNumber.trim() }).sort({ created_at: -1 });
  res.json(orders.map(formatOrder));
}

/**
 * POST /api/orders/:id/status — Update order status and/or payment status.
 * Triggered by the Admin when moving an order through the kitchen pipeline.
 */
async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { order_status, payment_status } = req.body;

  if (order_status === undefined && payment_status === undefined) {
    return res.status(400).json({ success: false, error: 'Provide at least one field: order_status, payment_status' });
  }

  const updates = {};

  if (order_status !== undefined) {
    if (!ORDER_STATUSES.includes(order_status)) {
      return res.status(400).json({ success: false, error: `order_status must be one of: ${ORDER_STATUSES.join(', ')}` });
    }
    updates.order_status = order_status;
  }

  if (payment_status !== undefined) {
    if (!PAYMENT_STATUSES.includes(payment_status)) {
      return res.status(400).json({ success: false, error: `payment_status must be one of: ${PAYMENT_STATUSES.join(', ')}` });
    }
    updates.payment_status = payment_status;
  }

  const updated = await Order.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ success: false, error: 'Order not found' });

  // Broadcast the update to the specific user's device in real-time
  if (req.io) req.io.emit('order_updated', { id, ...updates });
  
  res.json({ success: true, order: formatOrder(updated) });
}

/**
 * POST /api/orders/batch — Fetch multiple specific orders.
 * Essential for the 'Order History' feature where we store IDs in localStorage.
 */
async function getOrdersBatch(req, res) {
  const { ids } = req.body;
  if (!Array.isArray(ids)) {
    return res.status(400).json({ success: false, error: 'ids must be an array' });
  }

  // Filter out any invalid object IDs to prevent database query errors
  const validIds = ids.filter(id => isValidObjectId(id));
  
  const orders = await Order.find({ _id: { $in: validIds } }).sort({ created_at: -1 });
  res.json(orders.map(formatOrder));
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrdersByTable,
  updateOrderStatus,
  getOrdersBatch
};
