const mongoose = require('mongoose');

const bikeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['standard', 'premium', 'mountain', 'folding'],
    default: 'standard'
  },
  batteryRange: { type: Number, required: true }, // in km
  maxSpeed: { type: Number, required: true }, // in km/h
  pricePerHour: { type: Number, required: true },
  pricePerDay: { type: Number, required: true },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true,
      index: '2dsphere'
    },
    address: String
  },
  available: { type: Boolean, default: true },
  batteryLevel: { type: Number, default: 100 }, // percentage
  totalRides: { type: Number, default: 0 },
  maintenanceStatus: {
    type: String,
    enum: ['good', 'due', 'overdue'],
    default: 'good'
  },
  lastMaintenance: { type: Date },
  qrCode: { type: String, unique: true },
  createdAt: { type: Date, default: Date.now }
});

bikeSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Bike', bikeSchema);