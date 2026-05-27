const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const DeliveryPartner = require('../models/DeliveryPartner');
const DeliveryAssignment = require('../models/DeliveryAssignment');
const Tip = require('../models/Tip');

// @desc    Get dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, totalProducts, totalOrders,
      pendingOrders, deliveredOrders, cancelledOrders,
      lowStockProducts, outOfStockProducts,
      totalDeliveryPartners, activeDeliveryPartners
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: { $in: ['placed', 'confirmed', 'processing'] } }),
      Order.countDocuments({ orderStatus: 'delivered' }),
      Order.countDocuments({ orderStatus: 'cancelled' }),
      Product.countDocuments({ stock: { $gt: 0, $lte: 10 } }),
      Product.countDocuments({ stock: 0 }),
      DeliveryPartner.countDocuments({ isApproved: true }),
      DeliveryPartner.countDocuments({ isApproved: true, isAvailable: true })
    ]);

    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const categorySales = await Order.aggregate([
      { $match: { orderStatus: 'delivered' } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: '$productInfo' },
      {
        $group: {
          _id: '$productInfo.category',
          totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          count: { $sum: '$items.quantity' }
        }
      }
    ]);

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalUsers, totalProducts, totalOrders,
        pendingOrders, deliveredOrders, cancelledOrders,
        lowStockProducts, outOfStockProducts,
        totalRevenue, totalDeliveryPartners, activeDeliveryPartners
      },
      monthlyRevenue,
      categorySales,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, users, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle user status
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot modify admin account.' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}!`, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all delivery partners
const getAllDeliveryPartners = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, isApproved } = req.query;
    const query = {};
    if (isApproved !== undefined) query.isApproved = isApproved === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const total = await DeliveryPartner.countDocuments(query);
    const partners = await DeliveryPartner.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, partners, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/reject delivery partner
const updateDeliveryPartnerStatus = async (req, res) => {
  try {
    const { isApproved, isActive } = req.body;
    const partner = await DeliveryPartner.findByIdAndUpdate(
      req.params.id,
      { ...(isApproved !== undefined && { isApproved }), ...(isActive !== undefined && { isActive }) },
      { new: true }
    );
    if (!partner) return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
    res.json({ success: true, message: 'Status updated!', partner });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Give tip to delivery partner
const giveTip = async (req, res) => {
  try {
    const { deliveryPartnerId, orderId, amount, note } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid tip amount.' });
    }

    const partner = await DeliveryPartner.findById(deliveryPartnerId);
    if (!partner) return res.status(404).json({ success: false, message: 'Delivery partner not found.' });

    const tip = await Tip.create({
      deliveryPartner: deliveryPartnerId,
      order: orderId || null,
      amount,
      note: note || '',
      givenBy: 'admin'
    });

    await DeliveryPartner.findByIdAndUpdate(deliveryPartnerId, {
      $inc: { totalTips: amount }
    });

    // Notify delivery partner via socket
    const io = req.app.get('io');
    if (io) {
      io.to(`dp-${deliveryPartnerId}`).emit('tip-received', {
        amount,
        note,
        message: `You received a ₹${amount} tip from the shop!`
      });
    }

    res.json({ success: true, message: `₹${amount} tip sent to ${partner.name}!`, tip });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign order to delivery partner
const assignOrderToPartner = async (req, res) => {
  try {
    const { orderId, deliveryPartnerId } = req.body;

    const order = await Order.findById(orderId).populate('user', 'name phone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const partner = await DeliveryPartner.findById(deliveryPartnerId);
    if (!partner) return res.status(404).json({ success: false, message: 'Delivery partner not found.' });
    if (!partner.isApproved || !partner.isActive) {
      return res.status(400).json({ success: false, message: 'Delivery partner is not available.' });
    }

    // Create or update assignment
    let assignment = await DeliveryAssignment.findOne({ order: orderId });
    if (!assignment) {
      assignment = await DeliveryAssignment.create({
        order: orderId,
        deliveryPartner: deliveryPartnerId,
        status: 'assigned',
        assignedAt: new Date(),
        customerAddress: order.shippingAddress,
        statusHistory: [{ status: 'assigned', note: 'Assigned by admin' }]
      });
    } else {
      assignment.deliveryPartner = deliveryPartnerId;
      assignment.status = 'assigned';
      assignment.assignedAt = new Date();
      assignment.statusHistory.push({ status: 'assigned', note: 'Reassigned by admin' });
      await assignment.save();
    }

    // Update order status
    await Order.findByIdAndUpdate(orderId, {
      orderStatus: 'processing',
      $push: { statusHistory: { status: 'processing', note: `Assigned to ${partner.name}` } }
    });

    // Notify delivery partner via socket
    const io = req.app.get('io');
    if (io) {
      io.to(`dp-${deliveryPartnerId}`).emit('new-order-assigned', {
        assignment,
        order,
        message: `New delivery assigned: Order #${order.orderId}`
      });
    }

    res.json({ success: true, message: `Order assigned to ${partner.name}!`, assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all delivery assignments
const getAllAssignments = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await DeliveryAssignment.countDocuments(query);
    const assignments = await DeliveryAssignment.find(query)
      .populate({ path: 'order', populate: { path: 'user', select: 'name phone email' } })
      .populate('deliveryPartner', 'name phone email vehicleType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, assignments, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get analytics
const getAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - Number(period));

    const dailyOrders = await Order.aggregate([
      { $match: { createdAt: { $gte: daysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topProducts = await Order.aggregate([
      { $match: { orderStatus: 'delivered' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          image: { $first: '$items.image' },
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 }
    ]);

    res.json({ success: true, dailyOrders, topProducts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats, getAllUsers, toggleUserStatus,
  getAllDeliveryPartners, updateDeliveryPartnerStatus,
  giveTip, assignOrderToPartner, getAllAssignments, getAnalytics
};
