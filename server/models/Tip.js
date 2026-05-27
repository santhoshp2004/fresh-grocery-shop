const mongoose = require('mongoose');

const tipSchema = new mongoose.Schema({
  deliveryPartner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryPartner',
    required: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  amount: { type: Number, required: true, min: 0 },
  note: { type: String, default: '' },
  givenBy: { type: String, default: 'admin' }
}, { timestamps: true });

module.exports = mongoose.model('Tip', tipSchema);
