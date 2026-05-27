const express = require('express');
const router = express.Router();
const {
  createOrder, getUserOrders, getOrder,
  cancelOrder, getAllOrders, updateOrderStatus
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.post('/', createOrder);
router.get('/', getUserOrders);
router.get('/admin/all', adminOnly, getAllOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id', adminOnly, updateOrderStatus);

module.exports = router;
