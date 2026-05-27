const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyPayment, getPaymentDetails } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyPayment);
router.get('/:orderId', getPaymentDetails);

module.exports = router;
