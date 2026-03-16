const express = require('express');
const router = express.Router();
const Bike = require('../models/Bike');
const Booking = require('../models/Booking');
const { auth, optionalAuth } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const QRCode = require('qrcode');

// Get nearby bikes
router.get('/nearby', optionalAuth, async (req, res) => {
  try {
    const { lat, lng, radius = 5, type } = req.query;

    const query = {
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radius * 1000
        }
      }
    };

    if (type) {
      query.type = type;
    }

    let bikes = await Bike.find(query);

    // Calculate distance for each bike
    bikes = bikes.map(bike => {
      const bikeObj = bike.toObject();
      if (req.user) {
        // Add user-specific data if needed
      }
      return bikeObj;
    });

    res.json(bikes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get bike details
router.get('/:id', async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    // Get upcoming bookings for this bike
    const upcomingBookings = await Booking.find({
      bike: bike._id,
      status: { $in: ['confirmed', 'active'] },
      startTime: { $gte: new Date() }
    }).select('startTime endTime');

    res.json({
      ...bike.toObject(),
      upcomingBookings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search bikes by location or name
router.get('/search/:query', async (req, res) => {
  try {
    const searchQuery = req.params.query;
    
    const bikes = await Bike.find({
      $or: [
        { name: { $regex: searchQuery, $options: 'i' } },
        { 'location.address': { $regex: searchQuery, $options: 'i' } }
      ],
      available: true
    }).limit(20);

    res.json(bikes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get bike availability
router.get('/:id/availability', async (req, res) => {
  try {
    const { date } = req.query;
    const queryDate = date ? new Date(date) : new Date();

    const bookings = await Booking.find({
      bike: req.params.id,
      status: { $in: ['confirmed', 'active'] },
      $or: [
        { startTime: { $lte: queryDate }, endTime: { $gte: queryDate } },
        { startTime: { $gte: queryDate } }
      ]
    }).select('startTime endTime');

    res.json({
      available: bookings.length === 0,
      bookings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate QR code for bike
router.get('/:id/qrcode', adminAuth, async (req, res) => {
  try {
    const bike = await Bike.findById(req.params.id);
    
    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    const qrData = JSON.stringify({
      bikeId: bike._id,
      name: bike.name,
      type: bike.type
    });

    const qrCode = await QRCode.toDataURL(qrData);
    
    // Save QR code to bike
    bike.qrCode = qrCode;
    await bike.save();

    res.json({ qrCode });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Unlock bike via QR code
router.post('/unlock', auth, async (req, res) => {
  try {
    const { qrData } = req.body;
    const bikeData = JSON.parse(qrData);

    const bike = await Bike.findById(bikeData.bikeId);
    
    if (!bike || !bike.available) {
      return res.status(400).json({ error: 'Bike not available' });
    }

    // Create active booking
    const booking = new Booking({
      user: req.userId,
      bike: bike._id,
      startTime: new Date(),
      status: 'active',
      totalAmount: 0 // Will be calculated at end
    });

    await booking.save();

    // Update bike availability
    bike.available = false;
    await bike.save();

    res.json({
      message: 'Bike unlocked successfully',
      bookingId: booking._id,
      unlockCode: Math.floor(1000 + Math.random() * 9000) // Simple unlock code
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Report bike issue
router.post('/:id/report', auth, async (req, res) => {
  try {
    const { issue, description } = req.body;

    const report = {
      user: req.userId,
      issue,
      description,
      reportedAt: new Date()
    };

    await Bike.findByIdAndUpdate(req.params.id, {
      $push: { reports: report },
      maintenanceStatus: 'due'
    });

    // Notify admin (you can add email/SMS notification here)

    res.json({ message: 'Issue reported successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;