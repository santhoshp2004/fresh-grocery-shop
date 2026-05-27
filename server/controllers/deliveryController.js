const geolib = require('geolib');

// Shop location from environment
const getShopLocation = () => ({
  latitude: parseFloat(process.env.SHOP_LAT) || 11.0168,
  longitude: parseFloat(process.env.SHOP_LNG) || 76.9558
});

const DELIVERY_RADIUS_KM = parseFloat(process.env.DELIVERY_RADIUS_KM) || 3;

// @desc    Check delivery availability
// @route   POST /api/delivery/check
const checkDelivery = async (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Latitude and longitude are required.' });
    }

    const shopLocation = getShopLocation();
    const customerLocation = { latitude: parseFloat(lat), longitude: parseFloat(lng) };

    const distanceMeters = geolib.getDistance(shopLocation, customerLocation);
    const distanceKm = distanceMeters / 1000;

    const isDeliverable = distanceKm <= DELIVERY_RADIUS_KM;

    res.json({
      success: true,
      isDeliverable,
      distanceKm: Math.round(distanceKm * 100) / 100,
      deliveryRadiusKm: DELIVERY_RADIUS_KM,
      shopLocation: {
        lat: shopLocation.latitude,
        lng: shopLocation.longitude
      },
      message: isDeliverable
        ? `Great! We deliver to your location. Distance: ${(distanceKm).toFixed(2)} km`
        : `Delivery is currently available only within ${DELIVERY_RADIUS_KM} KM radius. Your location is outside our delivery area. Please visit our shop directly or contact our staff.`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get shop info
// @route   GET /api/delivery/shop-info
const getShopInfo = async (req, res) => {
  try {
    const shopLocation = getShopLocation();
    res.json({
      success: true,
      shopInfo: {
        name: 'Fresh Grocery Shop',
        lat: shopLocation.latitude,
        lng: shopLocation.longitude,
        deliveryRadiusKm: DELIVERY_RADIUS_KM,
        phone: process.env.SHOP_PHONE || '+91 98765 43210',
        whatsapp: process.env.SHOP_WHATSAPP || '+91 98765 43210',
        address: process.env.SHOP_ADDRESS || 'Fresh Grocery Shop, Main Street, Coimbatore, Tamil Nadu',
        timings: '7:00 AM - 9:00 PM',
        deliveryCharge: 40,
        freeDeliveryAbove: 299
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { checkDelivery, getShopInfo };
