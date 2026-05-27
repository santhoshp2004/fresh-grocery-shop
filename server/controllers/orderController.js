const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');

// @desc    Create order
// @route   POST /api/orders
const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod, couponCode, deliveryNotes } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty.' });
    }

    // Validate stock
    for (const item of cart.items) {
      if (!item.product || !item.product.isActive) {
        return res.status(400).json({ success: false, message: `Product ${item.product?.name || 'unknown'} is not available.` });
      }
      if (item.product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${item.product.name}.` });
      }
    }

    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.image,
      price: item.product.price,
      quantity: item.quantity,
      unit: item.product.unit
    }));

    let itemsPrice = cart.totalAmount;
    let discount = 0;
    let deliveryCharge = itemsPrice >= 299 ? 0 : 40;

    // Apply coupon
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() }
      });

      if (!coupon) {
        return res.status(400).json({ success: false, message: 'Invalid or expired coupon.' });
      }
      if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({ success: false, message: 'Coupon usage limit reached.' });
      }
      if (coupon.usedBy.includes(req.user._id)) {
        return res.status(400).json({ success: false, message: 'You have already used this coupon.' });
      }
      if (itemsPrice < coupon.minOrderAmount) {
        return res.status(400).json({ success: false, message: `Minimum order amount ₹${coupon.minOrderAmount} required for this coupon.` });
      }

      if (coupon.discountType === 'percentage') {
        discount = (itemsPrice * coupon.discountValue) / 100;
        if (coupon.maxDiscountAmount > 0) {
          discount = Math.min(discount, coupon.maxDiscountAmount);
        }
      } else {
        discount = coupon.discountValue;
      }

      coupon.usedCount += 1;
      coupon.usedBy.push(req.user._id);
      await coupon.save();
    }

    const totalAmount = itemsPrice + deliveryCharge - discount;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      deliveryCharge,
      discount,
      totalAmount,
      couponCode: couponCode || '',
      deliveryNotes: deliveryNotes || '',
      estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      statusHistory: [{ status: 'placed', note: 'Order placed successfully' }]
    });

    // Reduce stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity }
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    // Create notification
    await Notification.create({
      user: req.user._id,
      title: 'Order Placed!',
      message: `Your order #${order.orderId} has been placed successfully.`,
      type: 'order',
      link: `/orders/${order._id}`
    });

    // Create delivery assignment (pending)
    const DeliveryAssignment = require('../models/DeliveryAssignment');
    await DeliveryAssignment.create({
      order: order._id,
      status: 'pending',
      customerAddress: order.shippingAddress,
      statusHistory: [{ status: 'pending', note: 'Awaiting delivery partner' }]
    });

    // Notify admin and available delivery partners via socket
    const io = req.app.get('io');
    if (io) {
      io.to('admin-room').emit('new-order', {
        order,
        message: `New order #${order.orderId} placed!`
      });
      io.emit('new-delivery-available', {
        orderId: order._id,
        orderRef: order.orderId,
        message: `New delivery available: Order #${order.orderId}`
      });
    }

    res.status(201).json({ success: true, message: 'Order placed successfully!', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Order.countDocuments({ user: req.user._id });
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      orders,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Allow admin or order owner
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (['delivered', 'cancelled', 'out_for_delivery'].includes(order.orderStatus)) {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage.' });
    }

    order.orderStatus = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelReason = req.body.reason || 'Cancelled by customer';
    order.statusHistory.push({ status: 'cancelled', note: order.cancelReason });

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    await order.save();

    await Notification.create({
      user: req.user._id,
      title: 'Order Cancelled',
      message: `Your order #${order.orderId} has been cancelled.`,
      type: 'order'
    });

    res.json({ success: true, message: 'Order cancelled successfully!', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};
    if (status) query.orderStatus = status;
    if (search) query.orderId = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      orders,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.orderStatus = orderStatus;
    order.statusHistory.push({ status: orderStatus, note: note || '' });

    if (orderStatus === 'delivered') {
      order.deliveredAt = new Date();
      order.paymentStatus = order.paymentMethod === 'cod' ? 'paid' : order.paymentStatus;
    }

    await order.save();

    await Notification.create({
      user: order.user,
      title: 'Order Update',
      message: `Your order #${order.orderId} status: ${orderStatus.replace(/_/g, ' ').toUpperCase()}`,
      type: 'order'
    });

    res.json({ success: true, message: 'Order status updated!', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createOrder, getUserOrders, getOrder, cancelOrder, getAllOrders, updateOrderStatus };
