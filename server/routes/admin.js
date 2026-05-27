const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, toggleUserStatus,
  getAllDeliveryPartners, updateDeliveryPartnerStatus,
  giveTip, assignOrderToPartner, getAllAssignments, getAnalytics
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);

// Users
router.get('/users', getAllUsers);
router.put('/users/:id/toggle', toggleUserStatus);

// Delivery Partners
router.get('/delivery-partners', getAllDeliveryPartners);
router.put('/delivery-partners/:id/status', updateDeliveryPartnerStatus);
router.post('/delivery-partners/tip', giveTip);

// Delivery Assignments
router.get('/assignments', getAllAssignments);
router.post('/assignments/assign', assignOrderToPartner);

module.exports = router;
