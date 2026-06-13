const touristService = require('./tourist.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { localize } = require('../../utils/localize');

/**
 * @desc    Get current tourist profile
 * @route   GET /api/v1/tourists/profile
 * @access  Private (Tourist only)
 */
exports.getTouristProfile = AsyncHandler(async (req, res) => {
  const profile = await touristService.getTouristProfile(req.user.userId);
  res.status(200).json(new ApiResponse(200, profile, 'Profile retrieved successfully'));
});

/**
 * @desc    Update travel preferences
 * @route   PUT /api/v1/tourists/preferences
 * @access  Private (Tourist only)
 */
exports.updateTravelPreferences = AsyncHandler(async (req, res) => {
  const { travelPreferences } = req.body;
  const profile = await touristService.updateTravelPreferences(req.user.userId, travelPreferences);
  res.status(200).json(new ApiResponse(200, profile, 'Travel preferences updated successfully'));
});

/**
 * @desc    View my bookings
 * @route   GET /api/v1/tourists/bookings
 * @access  Private (Tourist only)
 */
exports.viewMyBookings = AsyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const bookings = await touristService.viewMyBookings(req.user.userId, { page, limit });
  
  const locale = req.locale;
  if (bookings && bookings.results) {
    bookings.results = bookings.results.map(doc => {
      const booking = doc.toObject ? doc.toObject() : doc;
      if (booking.landmarkId) {
        booking.landmarkId = localize(booking.landmarkId, locale);
      }
      return booking;
    });
  }

  res.status(200).json(new ApiResponse(200, bookings, 'Bookings retrieved successfully'));
});

/**
 * @desc    View my itineraries
 * @route   GET /api/v1/tourists/itineraries
 * @access  Private (Tourist only)
 */
exports.viewMyItineraries = AsyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const itineraries = await touristService.viewMyItineraries(req.user.userId, { page, limit });
  res.status(200).json(new ApiResponse(200, itineraries, 'Itineraries retrieved successfully'));
});
