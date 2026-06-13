const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'BOOKING_CREATED',
      'BOOKING_CANCELLED',
      'PAYMENT_SUCCESS',
      'ITINERARY_CONFIRMED',
      'ITINERARY_CANCELLED',
      'GUIDE_ASSIGNED',
      'GUIDE_APPROVED',
      'GUIDE_REJECTED',
      'NEW_ASSIGNMENT',
      'ASSIGNMENT_CANCELLED'
    ]
  },
  /**
   * Raw template variables stored at dispatch time (e.g. { landmark: 'Pyramids', amount: '500' }).
   * title/body are NOT stored — they are rendered at read-time from the template
   * using the user's current languagePref. This means language switches always
   * reflect correctly on all historical notifications.
   */
  params: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  referenceType: {
    type: String,
    enum: ['TourBooking', 'Itinerary', 'TourGuideProfile', null],
    default: null
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Optimize query for fetching user's unread notifications
notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
