const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  paymentId: { type: String, unique: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentMethod: {
    type: String,
    enum: ['card', 'upi', 'googlepay', 'paytm', 'wallet', 'razorpay'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  paymentDetails: mongoose.Schema.Types.Mixed,
  refundDetails: {
    amount: Number,
    reason: String,
    date: Date,
    transactionId: String
  },
  createdAt: { type: Date, default: Date.now },
  completedAt: Date
});

paymentSchema.pre('save', async function(next) {
  if (!this.paymentId) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const count = await mongoose.model('Payment').countDocuments();
    this.paymentId = `PAY${year}${month}${(count + 1).toString().padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);