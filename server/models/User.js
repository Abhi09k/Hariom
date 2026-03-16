const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, required: true },
  photoURL: String,
  role: { 
    type: String, 
    enum: ['user', 'admin', 'support'],
    default: 'user' 
  },
  walletBalance: { type: Number, default: 0 },
  totalRides: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 },
  preferredPaymentMethod: String,
  savedLocations: [{
    name: String,
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  }],
  createdAt: { type: Date, default: Date.now },
  lastLogin: Date,
  isActive: { type: Boolean, default: true },
  fcmToken: String // for push notifications
});

module.exports = mongoose.model('User', userSchema);