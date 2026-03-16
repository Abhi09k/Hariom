const express = require('express');
const router = express.Router();
const Bike = require('../models/Bike');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Get nearby bikes
router.get('/bikes/nearby', async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;
    
    const bikes = await Bike.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000
        }
      },
      available: true
    });
    
    res.json(bikes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Book a bike
router.post('/bookings', auth, async (req, res) => {
  try {
    const { bikeId, startTime, endTime, totalAmount } = req.body;
    
    const bike = await Bike.findById(bikeId);
    if (!bike.available) {
      return res.status(400).json({ error: 'Bike not available' });
    }
    
    const booking = new Booking({
      user: req.userId,
      bike: bikeId,
      startTime,
      endTime,
      totalAmount,
      status: 'pending'
    });
    
    await booking.save();
    
    // Update bike availability
    bike.available = false;
    await bike.save();
    
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Process payment
router.post('/payments', auth, async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod, paymentDetails } = req.body;
    
    const payment = new Payment({
      booking: bookingId,
      user: req.userId,
      amount,
      paymentMethod,
      paymentDetails,
      status: 'completed'
    });
    
    await payment.save();
    
    // Update booking status
    await Booking.findByIdAndUpdate(bookingId, {
      status: 'confirmed',
      payment: payment._id
    });
    
    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's active ride
router.get('/rides/active', auth, async (req, res) => {
  try {
    const activeRide = await Booking.findOne({
      user: req.userId,
      status: 'active'
    }).populate('bike');
    
    res.json(activeRide);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// End ride
router.post('/rides/:id/end', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    booking.status = 'completed';
    booking.endTime = new Date();
    await booking.save();
    
    // Make bike available again
    await Bike.findByIdAndUpdate(booking.bike, { available: true });
    
    res.json({ message: 'Ride ended successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get dashboard stats
router.get('/admin/stats', adminAuth, async (req, res) => {
  try {
    const totalBikes = await Bike.countDocuments();
    const activeRides = await Booking.countDocuments({ status: 'active' });
    const totalUsers = await User.countDocuments();
    
    const revenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    res.json({
      totalBikes,
      activeRides,
      totalUsers,
      revenue: revenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Add bike
router.post('/admin/bikes', adminAuth, async (req, res) => {
  try {
    const bike = new Bike(req.body);
    await bike.save();
    res.status(201).json(bike);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Update bike
router.put('/admin/bikes/:id', adminAuth, async (req, res) => {
  try {
    const bike = await Bike.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(bike);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Delete bike
router.delete('/admin/bikes/:id', adminAuth, async (req, res) => {
  try {
    await Bike.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bike deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Get all bookings
router.get('/admin/bookings', adminAuth, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('bike')
      .sort('-createdAt');
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;