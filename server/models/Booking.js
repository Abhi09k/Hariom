const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bike: { type: mongoose.Schema.Types.ObjectId, ref: 'Bike', required: true },
  startTime: { type: Date, required: true },
  endTime: Date,
  scheduledEndTime: Date,
  duration: Number, // in minutes
  distance: Number, // in km
  totalAmount: { type: Number, required: true },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
    default: 'pending'
  },
  qrCode: String,
  unlockCode: String,
  startLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: [Number],
    address: String
  },
  endLocation: {
    type: { type: String, enum: ['Point'] },
    coordinates: [Number],
    address: String
  },
  route: [{
    timestamp: Date,
    location: {
      lat: Number,
      lng: Number
    },
    speed: Number,
    batteryLevel: Number
  }],
  rating: {
    score: { type: Number, min: 1, max: 5 },
    review: String,
    createdAt: Date
  },
  createdAt: { type: Date, default: Date.now }
});

// Generate booking ID before saving
bookingSchema.pre('save', async function(next) {
  if (!this.bookingId) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const count = await mongoose.model('Booking').countDocuments();
    this.bookingId = `V${year}${month}${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);