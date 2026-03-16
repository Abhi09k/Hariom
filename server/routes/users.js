const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Booking = require('../models/Booking');
const { auth } = require('../middleware/auth');
const multer = require('multer');
const sharp = require('sharp');

// Update profile
router.patch('/profile', auth, async (req, res) => {
  const updates = ['name', 'email', 'preferredPaymentMethod'];
  const updateData = {};

  updates.forEach(field => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-tokens');

    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Upload profile picture
const upload = multer({
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(new Error('Please upload an image file'));
    }
    cb(null, true);
  }
});

router.post('/profile/picture', auth, upload.single('avatar'), async (req, res) => {
  try {
    const buffer = await sharp(req.file.buffer)
      .resize(250, 250)
      .png()
      .toBuffer();

    req.user.photoURL = `data:image/png;base64,${buffer.toString('base64')}`;
    await req.user.save();
    
    res.json({ photoURL: req.user.photoURL });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get user's ride history
router.get('/rides', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const rides = await Booking.find({ user: req.userId })
      .populate('bike', 'name image type')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments({ user: req.userId });

    res.json({
      rides,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get active ride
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

// Add money to wallet
router.post('/wallet/add', auth, async (req, res) => {
  try {
    const { amount, paymentId } = req.body;

    if (amount < 10) {
      return res.status(400).json({ error: 'Minimum amount is ₹10' });
    }

    req.user.walletBalance += amount;
    await req.user.save();

    // Create wallet transaction record
    await WalletTransaction.create({
      user: req.userId,
      amount,
      type: 'credit',
      paymentId,
      description: 'Added money to wallet'
    });

    res.json({ 
      balance: req.user.walletBalance,
      message: 'Money added successfully' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get wallet transactions
router.get('/wallet/transactions', auth, async (req, res) => {
  try {
    const transactions = await WalletTransaction.find({ user: req.userId })
      .sort('-createdAt')
      .limit(50);

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save favorite location
router.post('/locations', auth, async (req, res) => {
  try {
    const { name, address, coordinates } = req.body;

    req.user.savedLocations.push({
      name,
      address,
      coordinates
    });

    await req.user.save();
    res.json(req.user.savedLocations);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete favorite location
router.delete('/locations/:id', auth, async (req, res) => {
  try {
    req.user.savedLocations = req.user.savedLocations.filter(
      loc => loc._id.toString() !== req.params.id
    );
    await req.user.save();
    res.json({ message: 'Location deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update FCM token for push notifications
router.post('/fcm-token', auth, async (req, res) => {
  try {
    req.user.fcmToken = req.body.token;
    await req.user.save();
    res.json({ message: 'FCM token updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;