const express = require('express');
const router = express.Router();
const { checkDelivery, getShopInfo } = require('../controllers/deliveryController');

router.post('/check', checkDelivery);
router.get('/shop-info', getShopInfo);

module.exports = router;
