const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const paymentController = require('../controllers/paymentController');

// POST /api/payment/create-order — Create a Razorpay order for checkout
router.post('/create-order', asyncHandler(paymentController.createPaymentOrder));

// POST /api/payment/verify       — Verify signature after successful payment
router.post('/verify', asyncHandler(paymentController.verifyPayment));

// POST /api/payment/failure      — Handle payment failure / cancellation
router.post('/failure', asyncHandler(paymentController.handlePaymentFailure));

module.exports = router;
