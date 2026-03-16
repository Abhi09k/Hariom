const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Bike = require('../models/Bike');
const Payment = require('../models/Payment');
const { auth } = require('../middleware/auth');

// Create new booking
router.post('/', auth, async (req, res) => {
  try {
    const { bikeId, startTime, endTime, totalAmount, promoCode } = req.body;

    // Check bike availability
    const bike = await Bike.findById(bikeId);
    if (!bike.available) {
      return res.status(400).json({ error: 'Bike not available' });
    }

    // Check for conflicting bookings
    const conflictingBooking = await Booking.findOne({
      bike: bikeId,
      status: { $in: ['confirmed', 'active'] },
      $or: [
        { startTime: { $lte: new Date(endTime) }, endTime: { $gte: new Date(startTime) } }
      ]
    });

    if (conflictingBooking) {
      return res.status(400).json({ error: 'Bike already booked for this time' });
    }

    // Calculate duration
    const duration = Math.ceil(
      (new Date(endTime) - new Date(startTime)) / (1000 * 60)
    );

    const booking = new Booking({
      user: req.userId,
      bike: bikeId,
      startTime: new Date(startTime),
      scheduledEndTime: new Date(endTime),
      duration,
      totalAmount,
      status: 'confirmed'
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

// Get user's bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: req.userId };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('bike')
      .populate('payment')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get booking details
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('bike')
      .populate('user', 'name email phone photoURL')
      .populate('payment');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (booking.user._id.toString() !== req.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start ride
router.post('/:id/start', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.user.toString() !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ error: 'Booking cannot be started' });
    }

    booking.status = 'active';
    booking.startTime = new Date();
    await booking.save();

    res.json({ message: 'Ride started', booking });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update ride location (real-time tracking)
router.post('/:id/location', auth, async (req, res) => {
  try {
    const { lat, lng, speed, batteryLevel } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.userId) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    booking.route.push({
      timestamp: new Date(),
      location: { lat, lng },
      speed,
      batteryLevel
    });

    // Update bike battery level
    if (batteryLevel) {
      await Bike.findByIdAndUpdate(booking.bike, { batteryLevel });
    }

    await booking.save();

    res.json({ message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// End ride
router.post('/:id/end', auth, async (req, res) => {
  try {
    const { endLocation, distance } = req.body;

    const booking = await Booking.findById(req.params.id).populate('bike');

    if (!booking || booking.user.toString() !== req.userId) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status !== 'active') {
      return res.status(400).json({ error: 'Ride is not active' });
    }

    // Calculate final duration and amount
    const endTime = new Date();
    const actualDuration = Math.ceil((endTime - booking.startTime) / (1000 * 60));
    
    // Calculate amount based on actual duration
    const hours = Math.ceil(actualDuration / 60);
    const finalAmount = hours * booking.bike.pricePerHour;

    booking.status = 'completed';
    booking.endTime = endTime;
    booking.duration = actualDuration;
    booking.distance = distance || 0;
    booking.totalAmount = finalAmount;
    
    if (endLocation) {
      booking.endLocation = {
        type: 'Point',
        coordinates: [endLocation.lng, endLocation.lat],
        address: endLocation.address
      };
    }

    await booking.save();

    // Make bike available again
    await Bike.findByIdAndUpdate(booking.bike, { 
      available: true,
      $inc: { totalRides: 1 }
    });

    res.json({ 
      message: 'Ride ended',
      booking: {
        id: booking._id,
        duration: actualDuration,
        distance: distance || 0,
        amount: finalAmount
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel booking
router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.userId) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (!['confirmed', 'pending'].includes(booking.status)) {
      return res.status(400).json({ error: 'Booking cannot be cancelled' });
    }

    // Calculate cancellation fee if within 1 hour of start
    const now = new Date();
    const startTime = new Date(booking.startTime);
    const hoursUntilStart = (startTime - now) / (1000 * 60 * 60);

    let refundAmount = booking.totalAmount;
    if (hoursUntilStart < 1) {
      refundAmount = booking.totalAmount * 0.5; // 50% refund
    }

    booking.status = 'cancelled';
    await booking.save();

    // Make bike available again
    await Bike.findByIdAndUpdate(booking.bike, { available: true });

    // Process refund if payment exists
    if (booking.payment) {
      await Payment.findByIdAndUpdate(booking.payment, {
        status: 'refunded',
        refundDetails: {
          amount: refundAmount,
          reason: 'Booking cancelled',
          date: new Date()
        }
      });
    }

    res.json({ 
      message: 'Booking cancelled',
      refundAmount 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add rating and review
router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { rating, review } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking || booking.user.toString() !== req.userId) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ error: 'Can only rate completed rides' });
    }

    booking.rating = {
      score: rating,
      review,
      createdAt: new Date()
    };

    await booking.save();

    // Update bike's average rating
    const bikeBookings = await Booking.find({ 
      bike: booking.bike,
      'rating.score': { $exists: true }
    });

    const avgRating = bikeBookings.reduce((acc, curr) => 
      acc + curr.rating.score, 0) / bikeBookings.length;

    await Bike.findByIdAndUpdate(booking.bike, { averageRating: avgRating });

    res.json({ message: 'Rating submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;