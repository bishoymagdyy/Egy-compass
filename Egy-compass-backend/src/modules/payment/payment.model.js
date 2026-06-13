const mongoose = require('mongoose');

const paymentTransactionSchema = new mongoose.Schema({
  referenceId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    refPath: 'referenceType'
  },
  referenceType: {
    type: String,
    required: true,
    enum: ['TourBooking', 'Itinerary']
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  amount: { 
    type: Number, 
    required: true 
  },
  currency: { 
    type: String, 
    default: 'EGP' 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Success', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  provider: { 
    type: String, 
    enum: ['Paymob', 'Manual'],
    default: 'Paymob'
  },
  providerOrderId: {
    type: String,
    description: 'The internal Order ID registered in the Payment Gateway (e.g. Paymob order id)'
  },
  transactionId: {
    type: String,
    description: 'The actual successful/failed transaction receipt ID from the Gateway'
  },
  paymentType: {
    type: String,
    enum: ['card', 'wallet']
  },
  paidAt: Date,
  refundedAt: Date,
}, { timestamps: true });

// Indexes for fast lookups
paymentTransactionSchema.index({ referenceId: 1, referenceType: 1 });
paymentTransactionSchema.index({ userId: 1 });
paymentTransactionSchema.index({ status: 1 });
paymentTransactionSchema.index({ providerOrderId: 1 });

const PaymentTransaction = mongoose.model('PaymentTransaction', paymentTransactionSchema);
module.exports = PaymentTransaction;
