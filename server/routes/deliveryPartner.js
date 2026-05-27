const express = require('express');
const router = express.Router();
const {
  register, login, getProfile, updateProfile,
  toggleAvailability, getAvailableOrders, acceptOrder,
  updateDeliveryStatus, getMyDeliveries, getEarnings
} = require('../controllers/deliveryPartnerController');
const { protectDeliveryPartner } = require('../middleware/auth');

// Public
router.post('/register', register);
router.post('/login', login);

// Protected (delivery partner only)
router.get('/profile', protectDeliveryPartner, getProfile);
router.put('/profile', protectDeliveryPartner, updateProfile);
router.put('/availability', protectDeliveryPartner, toggleAvailability);
router.get('/orders/available', protectDeliveryPartner, getAvailableOrders);
router.put('/orders/:id/accept', protectDeliveryPartner, acceptOrder);
router.put('/orders/:id/status', protectDeliveryPartner, updateDeliveryStatus);
router.get('/my-deliveries', protectDeliveryPartner, getMyDeliveries);
router.get('/earnings', protectDeliveryPartner, getEarnings);

module.exports = router;
