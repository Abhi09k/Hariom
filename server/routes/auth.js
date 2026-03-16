const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const twilio = require('twilio');

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP via SMS (using Twilio)
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    
    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Store OTP in database (you might want to use Redis in production)
    // For now, we'll store in a temporary collection
    await OTP.findOneAndUpdate(
      { phone },
      { otp, expiry: otpExpiry },
      { upsert: true }
    );

    // Send SMS via Twilio
    // const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
    // await client.messages.create({
    //   body: `Your VoltRide OTP is: ${otp}`,
    //   from: process.env.TWILIO_PHONE,
    //   to: phone
    // });

    // For development, just log the OTP
    console.log(`OTP for ${phone}: ${otp}`);

    res.json({ 
      message: 'OTP sent successfully',
      dev: process.env.NODE_ENV === 'development' ? { otp } : undefined
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify OTP and login/register
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp, name } = req.body;

    // Verify OTP
    const otpRecord = await OTP.findOne({ phone });
    
    if (!otpRecord || otpRecord.otp !== otp || otpRecord.expiry < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Find or create user
    let user = await User.findOne({ phone });
    
    if (!user) {
      user = new User({
        phone,
        name: name || `User${phone.slice(-4)}`,
        role: 'user'
      });
      await user.save();
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, phone: user.phone, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Store token in user document
    user.tokens = user.tokens || [];
    user.tokens.push({ token });
    await user.save();

    // Delete used OTP
    await OTP.deleteOne({ phone });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        walletBalance: user.walletBalance
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Google OAuth login
router.post('/google', async (req, res) => {
  try {
    const { email, name, photoURL, googleId } = req.body;

    // Find or create user
    let user = await User.findOne({ email });
    
    if (!user) {
      user = new User({
        email,
        name,
        photoURL,
        googleId,
        role: 'user',
        isEmailVerified: true
      });
      await user.save();
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    user.tokens = user.tokens || [];
    user.tokens.push({ token });
    await user.save();

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL,
        role: user.role,
        walletBalance: user.walletBalance
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Logout
router.post('/logout', auth, async (req, res) => {
  try {
    // Remove current token
    req.user.tokens = req.user.tokens.filter(t => t.token !== req.token);
    await req.user.save();
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Logout from all devices
router.post('/logout-all', auth, async (req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.json({ message: 'Logged out from all devices' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      photoURL: req.user.photoURL,
      role: req.user.role,
      walletBalance: req.user.walletBalance,
      totalRides: req.user.totalRides,
      createdAt: req.user.createdAt
    }
  });
});

module.exports = router;