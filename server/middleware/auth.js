const jwt = require('jsonwebtoken');
const User = require('../models/User');
const DeliveryPartner = require('../models/DeliveryPartner');

/* ── Generate token ── */
const generateToken = (id, role = 'customer') => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

/* ── Protect: User (customer / admin) ── */
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Support both user and delivery partner tokens on shared routes
    if (decoded.role === 'deliveryPartner') {
      const dp = await DeliveryPartner.findById(decoded.id).select('-password');
      if (!dp || !dp.isActive) {
        return res.status(401).json({ success: false, message: 'Delivery partner not found or deactivated.' });
      }
      req.user = dp;
      req.userRole = 'deliveryPartner';
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found. Token invalid.' });
    }
    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account has been deactivated.' });
    }
    req.user = user;
    req.userRole = user.role;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    res.status(500).json({ success: false, message: 'Server error in authentication.' });
  }
};

/* ── Protect: Delivery Partner only ── */
const protectDeliveryPartner = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'deliveryPartner') {
      return res.status(403).json({ success: false, message: 'Access denied. Delivery partners only.' });
    }

    const dp = await DeliveryPartner.findById(decoded.id).select('-password');
    if (!dp) {
      return res.status(401).json({ success: false, message: 'Delivery partner not found.' });
    }
    if (!dp.isActive) {
      return res.status(401).json({ success: false, message: 'Account deactivated. Contact admin.' });
    }

    req.deliveryPartner = dp;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    res.status(500).json({ success: false, message: 'Server error in authentication.' });
  }
};

/* ── Admin only ── */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
  }
};

module.exports = { protect, protectDeliveryPartner, adminOnly, generateToken };
