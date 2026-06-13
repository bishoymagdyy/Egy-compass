const mongoose = require('mongoose');

const tourBookingSchema = new mongoose.Schema({
  landmarkId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landmark', required: true },
  touristId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  guideId: { type: mongoose.Schema.Types.ObjectId, ref: 'TourGuideProfile', default: null },
  date: { type: Date, required: true },
  time: String,
  groupSize: { type: Number, default: 1 },
  requestGuide: { type: Boolean, default: false },
  specialRequests: { type: String },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], default: 'Pending' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Pending' },
  totalPrice: { type: Number, required: true },
  priceSnapshot: {
    ticketPrice: { type: Number, required: true },
    guideRate:   { type: Number, default: 0 },
  },
  durationMinutes: { type: Number, default: 120 },
  cancelledAt: Date,
  cancelReason: String,
}, { timestamps: true });
// 1 is ascending and -1 is descending
tourBookingSchema.index({ landmarkId: 1, date: 1, status: 1 });
tourBookingSchema.index({ guideId: 1, date: 1 });
tourBookingSchema.index({ touristId: 1, status: 1 });
tourBookingSchema.index({ status: 1 });
tourBookingSchema.index({ paymentStatus: 1 });

const TourBooking = mongoose.model('TourBooking', tourBookingSchema);
module.exports = TourBooking;
