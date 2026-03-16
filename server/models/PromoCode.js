const mongoose = require('mongoose');

const promoSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  description: String,
  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true
  },
  discountValue: { type: Number, required: true },
  minBookingAmount: Number,
  maxDiscount: Number,
  validFrom: { type: Date, required: true },
  validUntil: { type: Date, required: true },
  usageLimit: Number,
  usedCount: { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 1 },
  applicableBikes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bike'
  }],
  applicableUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PromoCode', promoSchema);