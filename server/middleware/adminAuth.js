const jwt = require('jsonwebtoken');
const User = require('../models/User');

const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      throw new Error();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ 
      _id: decoded.userId,
      'tokens.token': token,
      isActive: true 
    });

    if (!user || user.role !== 'admin') {
      throw new Error();
    }

    req.token = token;
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Access denied. Admin only.' });
  }
};

const supportAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      throw new Error();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({ 
      _id: decoded.userId,
      'tokens.token': token,
      isActive: true 
    });

    if (!user || !['admin', 'support'].includes(user.role)) {
      throw new Error();
    }

    req.token = token;
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Access denied.' });
  }
};

module.exports = { adminAuth, supportAuth };