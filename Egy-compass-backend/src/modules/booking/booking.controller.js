const bookingService = require('./booking.service');
const ApiResponse = require('../../utils/ApiResponse');
const AsyncHandler = require('../../utils/AsyncHandler');
const { localize } = require('../../utils/localize');


/**
 * Create a new booking (Tourist Only)
 */
const createBooking = AsyncHandler(async (req, res) => {
  const locale = req.locale;
  const booking = await bookingService.createBooking(req.user.userId, req.body, locale);
  res.status(201).json(new ApiResponse(201, { booking }, 'Booking created successfully'));
});

/**
 * Get current tourist's bookings
 */
const getMyBookings = AsyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(req.query, req.user);
  const locale = req.locale;
  
  if (result.results) {
    result.results = result.results.map(booking => {
      // Need to convert Mongoose doc to plain object if we want to modify it, 
      // but localize() already handles .toObject().
      // However, booking itself might be a Mongoose document.
      const bookingObj = booking.toObject ? booking.toObject() : { ...booking };
      if (bookingObj.landmarkId) {
        bookingObj.landmarkId = localize(bookingObj.landmarkId, locale);
      }
      return bookingObj;
    });
  }
  
  res.status(200).json(new ApiResponse(200, result, 'My bookings fetched successfully'));
});

/**
 * Get all bookings (Admin/Guide Only)
 */
const getAllBookings = AsyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(req.query, req.user);
  const locale = req.locale;

  if (result.results) {
    result.results = result.results.map(booking => {
      const bookingObj = booking.toObject ? booking.toObject() : { ...booking };
      if (bookingObj.landmarkId) {
        bookingObj.landmarkId = localize(bookingObj.landmarkId, locale);
      }
      return bookingObj;
    });
  }

  res.status(200).json(new ApiResponse(200, result, 'All bookings fetched successfully'));
});

/**
 * Get single booking details (RBAC Protected)
 */
const getBooking = AsyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, { booking }, 'Booking details fetched successfully'));
});

/**
 * Cancel a booking (Tourist/Admin Only)
 */
const cancelBooking = AsyncHandler(async (req, res) => {
  const { cancelReason } = req.body;
  const locale = req.locale;
  const booking = await bookingService.cancelBooking(req.params.id, req.user, cancelReason, locale);
  res.status(200).json(new ApiResponse(200, { booking }, 'Booking cancelled successfully'));
});

/**
 * Update booking status (Admin/Guide Only)
 */
const updateStatus = AsyncHandler(async (req, res) => {
  const { status, cancelReason } = req.body;
  const booking = await bookingService.updateStatus(req.params.id, status, req.user, cancelReason);
  res.status(200).json(new ApiResponse(200, { booking }, 'Booking status updated successfully'));
});

/**
 * Assign a guide to a booking (Admin Only)
 */
const assignGuide = AsyncHandler(async (req, res) => {
  const { guideId } = req.body;
  const locale = req.locale;
  const booking = await bookingService.assignGuide(req.params.id, guideId, locale);
  res.status(200).json(new ApiResponse(200, { booking }, 'Guide assigned successfully'));
});

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBooking,
  cancelBooking,
  updateStatus,
  assignGuide,
};
