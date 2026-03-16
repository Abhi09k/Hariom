const express = require('express');
const router = express.Router();
const { adminAuth } = require('../middleware/adminAuth');
const User = require('../models/User');
const Bike = require('../models/Bike');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const PromoCode = require('../models/PromoCode');

// Dashboard stats
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalBikes,
      activeRides,
      totalUsers,
      todayRevenue,
      totalRevenue,
      popularBikes,
      recentBookings
    ] = await Promise.all([
      Bike.countDocuments(),
      Booking.countDocuments({ status: 'active' }),
      User.countDocuments({ role: 'user' }),
      Payment.aggregate([
        { $match: { status: 'completed', completedAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Booking.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$bike', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'bikes', localField: '_id', foreignField: '_id', as: 'bike' } }
      ]),
      Booking.find()
        .populate('user', 'name email')
        .populate('bike', 'name')
        .sort('-createdAt')
        .limit(10)
    ]);

    res.json({
      stats: {
        totalBikes,
        activeRides,
        totalUsers,
        todayRevenue: todayRevenue[0]?.total || 0,
        totalRevenue: totalRevenue[0]?.total || 0,
        activeRidesCount: activeRides
      },
      popularBikes,
      recentBookings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bike management
router.post('/bikes', adminAuth, async (req, res) => {
  try {
    const bike = new Bike(req.body);
    await bike.save();
    res.status(201).json(bike);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/bikes/:id', adminAuth, async (req, res) => {
  try {
    const bike = await Bike.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json(bike);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/bikes/:id', adminAuth, async (req, res) => {
  try {
    await Bike.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bike deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk import bikes
router.post('/bikes/bulk', adminAuth, async (req, res) => {
  try {
    const bikes = await Bike.insertMany(req.body.bikes);
    res.status(201).json({ 
      message: `${bikes.length} bikes imported successfully`,
      bikes 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// User management
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-tokens')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort('-createdAt');

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/users/:id/toggle-status', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ 
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      isActive: user.isActive 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/users/:id/role', adminAuth, async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-tokens');
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Booking management
router.get('/bookings', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email phone')
      .populate('bike')
      .populate('payment')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Payment tracking
router.get('/payments', adminAuth, async (req, res) => {
  try {
    const { startDate, endDate, page = 1, limit = 20 } = req.query;

    const query = {};
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const payments = await Payment.find(query)
      .populate('user', 'name email')
      .populate('booking')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments(query);

    // Calculate totals
    const totals = await Payment.aggregate([
      { $match: query },
      { $group: {
        _id: '$status',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }}
    ]);

    res.json({
      payments,
      totals,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Promo code management
router.post('/promocodes', adminAuth, async (req, res) => {
  try {
    const promo = new PromoCode(req.body);
    await promo.save();
    res.status(201).json(promo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/promocodes', adminAuth, async (req, res) => {
  try {
    const promos = await PromoCode.find().sort('-createdAt');
    res.json(promos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/promocodes/:id', adminAuth, async (req, res) => {
  try {
    const promo = await PromoCode.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(promo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/promocodes/:id', adminAuth, async (req, res) => {
  try {
    await PromoCode.findByIdAndDelete(req.params.id);
    res.json({ message: 'Promo code deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Maintenance alerts
router.get('/maintenance', adminAuth, async (req, res) => {
  try {
    const bikesNeedingMaintenance = await Bike.find({
      $or: [
        { maintenanceStatus: 'due' },
        { batteryLevel: { $lt: 20 } },
        { lastMaintenance: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }
      ]
    });

    res.json(bikesNeedingMaintenance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/maintenance/:id/complete', adminAuth, async (req, res) => {
  try {
    await Bike.findByIdAndUpdate(req.params.id, {
      maintenanceStatus: 'good',
      lastMaintenance: new Date()
    });
    res.json({ message: 'Maintenance completed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Revenue report
router.get('/reports/revenue', adminAuth, async (req, res) => {
  try {
    const { period = 'month' } = req.query;

    let groupBy;
    switch(period) {
      case 'day':
        groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } };
        break;
      case 'week':
        groupBy = { $week: '$completedAt' };
        break;
      case 'month':
        groupBy = { $dateToString: { format: '%Y-%m', date: '$completedAt' } };
        break;
      case 'year':
        groupBy = { $year: '$completedAt' };
        break;
    }

    const revenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: {
        _id: groupBy,
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }},
      { $sort: { '_id': 1 } }
    ]);

    res.json(revenue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;