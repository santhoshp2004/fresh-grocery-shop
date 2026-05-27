const DeliveryPartner = require('../models/DeliveryPartner');
const DeliveryAssignment = require('../models/DeliveryAssignment');
const Tip = require('../models/Tip');
const Order = require('../models/Order');
const { generateToken } = require('../middleware/auth');

/* ── Register ── */
const register = async (req, res) => {
  try {
    const { name, email, phone, password, vehicleType, vehicleNumber, licenseNumber } = req.body;

    const existing = await DeliveryPartner.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const dp = await DeliveryPartner.create({
      name, email, phone, password,
      vehicleType: vehicleType || 'bike',
      vehicleNumber: vehicleNumber || '',
      licenseNumber: licenseNumber || ''
    });

    const token = generateToken(dp._id, 'deliveryPartner');

    res.status(201).json({
      success: true,
      message: 'Registration successful! Awaiting admin approval.',
      token,
      deliveryPartner: {
        _id: dp._id, name: dp.name, email: dp.email,
        phone: dp.phone, role: 'deliveryPartner',
        isApproved: dp.isApproved, vehicleType: dp.vehicleType
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Login ── */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const dp = await DeliveryPartner.findOne({ email }).select('+password');
    if (!dp) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    if (!dp.isActive) {
      return res.status(401).json({ success: false, message: 'Account deactivated. Contact admin.' });
    }

    const isMatch = await dp.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = generateToken(dp._id, 'deliveryPartner');

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      deliveryPartner: {
        _id: dp._id, name: dp.name, email: dp.email,
        phone: dp.phone, role: 'deliveryPartner',
        isApproved: dp.isApproved, isAvailable: dp.isAvailable,
        vehicleType: dp.vehicleType, totalEarnings: dp.totalEarnings,
        totalDeliveries: dp.totalDeliveries, totalTips: dp.totalTips
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Get profile ── */
const getProfile = async (req, res) => {
  try {
    const dp = await DeliveryPartner.findById(req.deliveryPartner._id);
    res.json({ success: true, deliveryPartner: dp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Update profile ── */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, vehicleType, vehicleNumber, licenseNumber } = req.body;
    const dp = await DeliveryPartner.findByIdAndUpdate(
      req.deliveryPartner._id,
      { name, phone, vehicleType, vehicleNumber, licenseNumber },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: 'Profile updated!', deliveryPartner: dp });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Toggle availability ── */
const toggleAvailability = async (req, res) => {
  try {
    const dp = await DeliveryPartner.findById(req.deliveryPartner._id);
    dp.isAvailable = !dp.isAvailable;
    await dp.save();
    res.json({
      success: true,
      message: `You are now ${dp.isAvailable ? 'available' : 'unavailable'} for deliveries`,
      isAvailable: dp.isAvailable
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Get available orders (pending assignments) ── */
const getAvailableOrders = async (req, res) => {
  try {
    const assignments = await DeliveryAssignment.find({ status: 'pending' })
      .populate({
        path: 'order',
        populate: { path: 'user', select: 'name phone' }
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Accept an order ── */
const acceptOrder = async (req, res) => {
  try {
    // Check approval before accepting
    if (!req.deliveryPartner.isApproved) {
      return res.status(403).json({ success: false, message: 'Your account is pending admin approval.' });
    }

    const assignment = await DeliveryAssignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }
    if (assignment.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Order already taken.' });
    }

    // Check if partner already has an active delivery
    const activeDelivery = await DeliveryAssignment.findOne({
      deliveryPartner: req.deliveryPartner._id,
      status: { $in: ['accepted', 'picked_up', 'out_for_delivery'] }
    });
    if (activeDelivery) {
      return res.status(400).json({ success: false, message: 'Complete your current delivery first.' });
    }

    assignment.deliveryPartner = req.deliveryPartner._id;
    assignment.status = 'accepted';
    assignment.acceptedAt = new Date();
    assignment.statusHistory.push({ status: 'accepted', note: 'Accepted by delivery partner' });
    await assignment.save();

    // Update order status
    await Order.findByIdAndUpdate(assignment.order, {
      orderStatus: 'processing',
      $push: { statusHistory: { status: 'processing', note: 'Delivery partner assigned' } }
    });

    await assignment.populate({ path: 'order', populate: { path: 'user', select: 'name phone' } });

    res.json({ success: true, message: 'Order accepted! Head to the shop.', assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Update delivery status ── */
const updateDeliveryStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const assignment = await DeliveryAssignment.findOne({
      _id: req.params.id,
      deliveryPartner: req.deliveryPartner._id
    });

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const validTransitions = {
      accepted: ['picked_up'],
      picked_up: ['out_for_delivery'],
      out_for_delivery: ['delivered']
    };

    if (!validTransitions[assignment.status]?.includes(status)) {
      return res.status(400).json({ success: false, message: `Cannot change from ${assignment.status} to ${status}` });
    }

    assignment.status = status;
    assignment.statusHistory.push({ status, note: note || '' });

    if (status === 'picked_up') assignment.pickedUpAt = new Date();
    if (status === 'delivered') {
      assignment.deliveredAt = new Date();
      // Update partner stats
      await DeliveryPartner.findByIdAndUpdate(req.deliveryPartner._id, {
        $inc: { totalDeliveries: 1, totalEarnings: assignment.deliveryFee }
      });
    }

    await assignment.save();

    // Sync order status
    const orderStatusMap = {
      picked_up: 'out_for_delivery',
      out_for_delivery: 'out_for_delivery',
      delivered: 'delivered'
    };
    if (orderStatusMap[status]) {
      await Order.findByIdAndUpdate(assignment.order, {
        orderStatus: orderStatusMap[status],
        ...(status === 'delivered' ? { deliveredAt: new Date() } : {}),
        $push: { statusHistory: { status: orderStatusMap[status], note: note || '' } }
      });
    }

    res.json({ success: true, message: `Status updated to ${status}`, assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Get my deliveries ── */
const getMyDeliveries = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { deliveryPartner: req.deliveryPartner._id };
    if (status) {
      // Support comma-separated statuses: "accepted,picked_up,out_for_delivery"
      const statuses = status.split(',').map(s => s.trim());
      query.status = statuses.length === 1 ? statuses[0] : { $in: statuses };
    }

    const assignments = await DeliveryAssignment.find(query)
      .populate({ path: 'order', populate: { path: 'user', select: 'name phone' } })
      .sort({ createdAt: -1 });

    res.json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ── Get earnings ── */
const getEarnings = async (req, res) => {
  try {
    const dp = await DeliveryPartner.findById(req.deliveryPartner._id);
    const tips = await Tip.find({ deliveryPartner: req.deliveryPartner._id })
      .populate('order', 'orderId')
      .sort({ createdAt: -1 });

    const completedDeliveries = await DeliveryAssignment.find({
      deliveryPartner: req.deliveryPartner._id,
      status: 'delivered'
    }).sort({ createdAt: -1 }).limit(20);

    res.json({
      success: true,
      earnings: {
        totalEarnings: dp.totalEarnings,
        totalTips: dp.totalTips,
        totalDeliveries: dp.totalDeliveries,
        tips,
        recentDeliveries: completedDeliveries
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register, login, getProfile, updateProfile,
  toggleAvailability, getAvailableOrders, acceptOrder,
  updateDeliveryStatus, getMyDeliveries, getEarnings
};
