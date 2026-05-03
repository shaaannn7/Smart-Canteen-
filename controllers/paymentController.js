/**
 * PAYMENT CONTROLLER
 * Integration with the Razorpay API for secure online payments.
 * Handles order creation on Razorpay, cryptographic signature verification,
 * and real-time status updates via WebSockets.
 */

const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');

// ─── Razorpay Instance ──────────────────────────────────────
// Keys are loaded from environment variables (.env) — never hardcoded for security.
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * POST /api/payment/create-order
 * 
 * Creates a Razorpay order and links it to our internal MongoDB order.
 * The frontend uses the returned 'razorpay_order_id' to open the Razorpay Checkout modal.
 * 
 * Body: { order_id: string (our internal MongoDB order ID) }
 */
async function createPaymentOrder(req, res) {
  const { order_id } = req.body;

  if (!order_id) {
    return res.status(400).json({ success: false, error: 'order_id is required' });
  }

  // 1. Verify the internal order exists
  const order = await Order.findById(order_id);
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }

  // 2. Prevent double-payment for the same order
  if (order.payment_status === 'Paid') {
    return res.status(409).json({ success: false, error: 'Order is already paid' });
  }

  // 3. Prepare Razorpay order options
  // Note: 'amount' must be in paise (INR × 100)
  const options = {
    amount: Math.round(order.total_price * 100),
    currency: 'INR',
    receipt: order_id.toString(), // Link back to our internal ID
    notes: {
      table_number: order.table_number,
      internal_order_id: order_id.toString()
    }
  };

  // 4. Create the order on Razorpay servers
  let razorpayOrder;
  try {
    razorpayOrder = await razorpay.orders.create(options);
  } catch (error) {
    console.error('Razorpay Order Creation Failed:', error);
    // Forward the specific Razorpay error description if available
    const message = error.error?.description || error.message || 'Razorpay order creation failed';
    const err = new Error(message);
    err.statusCode = error.statusCode || 500;
    throw err;
  }

  // 5. Return payment details to the frontend
  res.json({
    success: true,
    razorpay_order_id: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    key_id: process.env.RAZORPAY_KEY_ID // Frontend needs the public key to initiate Checkout
  });
}

/**
 * POST /api/payment/verify
 * 
 * Verifies the Razorpay payment signature using HMAC SHA256.
 * This is CRITICAL for security — it ensures the payment was actually made through Razorpay.
 * On success, marks the internal order as 'Paid'.
 * 
 * Body: {
 *   razorpay_order_id: string,
 *   razorpay_payment_id: string,
 *   razorpay_signature: string,
 *   order_id: string (our MongoDB order ID)
 * }
 */
async function verifyPayment(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

  // --- Validate all required fields ---
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !order_id) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields for verification'
    });
  }

  // --- 1. Signature Verification (HMAC SHA256) ---
  // Razorpay creates a signature by hashing (order_id + "|" + payment_id) 
  // with our Secret Key. We must reproduce this hash to verify.
  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({
      success: false,
      error: 'Payment verification failed — invalid signature'
    });
  }

  // --- 2. Signature is valid → Update Order Status ---
  const order = await Order.findById(order_id);
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }

  order.payment_status = 'Paid';
  order.razorpay_order_id = razorpay_order_id;
  order.razorpay_payment_id = razorpay_payment_id;
  await order.save();

  // 3. Notify the user's device and the admin dashboard in real-time
  if (req.io) {
    req.io.emit('payment_verified', {
      id: order_id,
      payment_status: 'Paid',
      razorpay_payment_id
    });
  }

  res.json({
    success: true,
    message: 'Payment verified successfully',
    order_id: order._id,
    payment_id: razorpay_payment_id
  });
}

/**
 * POST /api/payment/failure
 * 
 * Records a payment failure in the logs and notifies the frontend via Socket.io.
 * This allows the user to retry the payment without creating a new order.
 * 
 * Body: { order_id: string, error_code?: string, error_description?: string }
 */
async function handlePaymentFailure(req, res) {
  const { order_id, error_code, error_description } = req.body;

  if (!order_id) {
    return res.status(400).json({ success: false, error: 'order_id is required' });
  }

  const order = await Order.findById(order_id);
  if (!order) {
    return res.status(404).json({ success: false, error: 'Order not found' });
  }

  // We log the failure but keep the internal payment_status as 'Pending' 
  // so the user can re-initiate the payment from their cart/history.
  console.error(`Payment failed for order ${order_id}: [${error_code}] ${error_description}`);

  if (req.io) {
    req.io.emit('payment_failed', { id: order_id, error_code, error_description });
  }

  res.json({
    success: true,
    message: 'Payment failure recorded successfully',
    order_id: order._id
  });
}

module.exports = {
  createPaymentOrder,
  verifyPayment,
  handlePaymentFailure
};
