const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
    if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    res.json({ success: true, wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/:productId', async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) wishlist = new Wishlist({ user: req.user._id, products: [] });

    const exists = wishlist.products.includes(req.params.productId);
    if (exists) {
      wishlist.products = wishlist.products.filter(p => p.toString() !== req.params.productId);
      await wishlist.save();
      return res.json({ success: true, message: 'Removed from wishlist', added: false, wishlist });
    }

    wishlist.products.push(req.params.productId);
    await wishlist.save();
    await wishlist.populate('products');
    res.json({ success: true, message: 'Added to wishlist!', added: true, wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete('/:productId', async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id });
    if (wishlist) {
      wishlist.products = wishlist.products.filter(p => p.toString() !== req.params.productId);
      await wishlist.save();
    }
    res.json({ success: true, message: 'Removed from wishlist!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
