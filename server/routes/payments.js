const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Create payment order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, bookingId } = req.body;

    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `receipt_${bookingId}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);

    // Create payment record
    const payment = new Payment({
      user: req.userId,
      booking: bookingId,
      amount,
      currency: 'INR',
      paymentMethod: 'razorpay',
      status: 'pending',
      razorpayOrderId: order.id
    });

    await payment.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      paymentId: payment._id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify payment
router.post('/verify', auth, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    // Update payment record
    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
    payment.status = 'completed';
    payment.razorpayPaymentId = razorpay_payment_id;
    payment.completedAt = new Date();
    await payment.save();

    // Update booking
    await Booking.findByIdAndUpdate(bookingId, {
      status: 'confirmed',
      payment: payment._id
    });

    res.json({ 
      message: 'Payment verified successfully',
      paymentId: payment.paymentId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Process wallet payment
router.post('/wallet', auth, async (req, res) => {
  try {
    const { amount, bookingId } = req.body;

    const user = await User.findById(req.userId);

    if (user.walletBalance < amount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Deduct from wallet
    user.walletBalance -= amount;
    await user.save();

    // Create payment record
    const payment = new Payment({
      user: req.userId,
      booking: bookingId,
      amount,
      currency: 'INR',
      paymentMethod: 'wallet',
      status: 'completed',
      completedAt: new Date()
    });

    await payment.save();

    // Update booking
    await Booking.findByIdAndUpdate(bookingId, {
      status: 'confirmed',
      payment: payment._id
    });

    res.json({ 
      message: 'Payment successful',
      balance: user.walletBalance,
      paymentId: payment.paymentId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Process UPI payment
router.post('/upi', auth, async (req, res) => {
  try {
    const { upiId, amount, bookingId } = req.body;

    // Create UPI payment intent (simplified - in production, use UPI gateway)
    const payment = new Payment({
      user: req.userId,
      booking: bookingId,
      amount,
      currency: 'INR',
      paymentMethod: 'upi',
      status: 'pending',
      paymentDetails: { upiId }
    });

    await payment.save();

    // Simulate UPI payment processing
    setTimeout(async () => {
      payment.status = 'completed';
      payment.completedAt = new Date();
      await payment.save();

      await Booking.findByIdAndUpdate(bookingId, {
        status: 'confirmed',
        payment: payment._id
      });
    }, 5000);

    res.json({ 
      message: 'UPI payment initiated',
      paymentId: payment.paymentId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get payment details
router.get('/:id', auth, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('user', 'name email')
      .populate('booking');

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Check if user owns this payment
    if (payment.user._id.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's payment history
router.get('/history/all', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.userId })
      .populate('booking')
      .sort('-createdAt')
      .limit(50);

    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Request refund
router.post('/:id/refund', auth, async (req, res) => {
  try {
    const { reason } = req.body;

    const payment = await Payment.findById(req.params.id);

    if (!payment || payment.user.toString() !== req.userId) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({ error: 'Payment cannot be refunded' });
    }

    // Process refund (simplified)
    payment.status = 'refunded';
    payment.refundDetails = {
      amount: payment.amount,
      reason,
      date: new Date()
    };
    await payment.save();

    // Update booking
    await Booking.findByIdAndUpdate(payment.booking, {
      status: 'refunded'
    });

    res.json({ message: 'Refund processed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;