const mongoose = require('mongoose');

const deliveryAssignmentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  deliveryPartner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryPartner',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'accepted', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending'
  },
  assignedAt: { type: Date },
  acceptedAt: { type: Date },
  pickedUpAt: { type: Date },
  deliveredAt: { type: Date },
  deliveryFee: { type: Number, default: 40 },
  tip: { type: Number, default: 0 },
  tipNote: { type: String, default: '' },
  customerAddress: {
    fullName: String,
    phone: String,
    addressLine1: String,
    city: String,
    pincode: String,
    lat: Number,
    lng: Number
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('DeliveryAssignment', deliveryAssignmentSchema);
