const express = require('express');
const validate = require('../../middlewares/validate');
const { authenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const bookingValidator = require('./booking.validator');
const bookingController = require('./booking.controller');

const router = express.Router();

/**
 * 🔒 ALL Booking routes require authentication
 */
router.use(authenticate);

// ── TOURIST ROUTES ──────────────────────────────────
// Create a booking
router.post(
  '/', 
  validate(bookingValidator.createBookingSchema, 'body'), 
  bookingController.createBooking
);

// Get my personal bookings
router.get(
  '/my', 
  validate(bookingValidator.listBookingsQuerySchema, 'query'), 
  bookingController.getMyBookings
);

// Self-cancellation
router.patch(
  '/:id/cancel', 
  bookingController.cancelBooking
);


// ── SHARED / DETAIL ROUTES ───────────────────────────
// Authenticated detail view (includes RBAC check in service)
router.get('/:id', bookingController.getBooking);


// ── ADMIN & GUIDE ROUTES ─────────────────────────────
// Admin/Guide: List all relevant bookings
router.get(
  '/', 
  authorize('Admin', 'Guide'), 
  validate(bookingValidator.listBookingsQuerySchema, 'query'), 
  bookingController.getAllBookings
);

// Admin/Guide: Update status
router.patch(
  '/:id/status', 
  authorize('Admin', 'Guide'), 
  validate(bookingValidator.updateStatusSchema, 'body'), 
  bookingController.updateStatus
);

// Admin Only: Assign a guide
router.patch(
  '/:id/assign-guide', 
  authorize('Admin'), 
  validate(bookingValidator.assignGuideSchema, 'body'), 
  bookingController.assignGuide
);

module.exports = router;
