const TouristProfile = require('./tourist.model');
const TourBooking = require('../booking/booking.model');
const Itinerary = require('../itinerary/itinerary.model');
const ApiError = require('../../utils/ApiError');
const paginate = require('../../utils/paginate');

/**
 * Retrieves the tourist profile.
 */
const getTouristProfile = async (userId) => {
  let profile = await TouristProfile.findOne({ userId }).populate('userId', 'firstName lastName email profileImage');
  if (!profile) {
    // Auto-create for Admins/Guides testing the frontend, or users who missed the creation step
    profile = await TouristProfile.create({ userId, travelPreferences: [] });
    profile = await TouristProfile.findOne({ userId }).populate('userId', 'firstName lastName email profileImage');
  }
  return profile;
};

/**
 * Updates the tourist travel preferences.
 */
const updateTravelPreferences = async (userId, travelPreferences) => {
  let profile = await TouristProfile.findOneAndUpdate(
    { userId },
    { travelPreferences: travelPreferences || [] },
    { new: true, runValidators: true }
  );

  if (!profile) {
    profile = await TouristProfile.create({ userId, travelPreferences: travelPreferences || [] });
  }
  return profile;
};

/**
 * Retrieves all bookings made by the tourist (paginated).
 */
const viewMyBookings = async (userId, options = {}) => {
  return await paginate(TourBooking, { touristId: userId }, {
    ...options,
    sort: { createdAt: -1 },
    populate: [
      { path: 'landmarkId', select: 'name location heroImageUrl translations' },
      { path: 'guideId', select: 'name rating' }
    ]
  });
};

/**
 * Retrieves all itineraries created by the tourist (paginated).
 */
const viewMyItineraries = async (userId, options = {}) => {
  return await paginate(Itinerary, { createdBy: userId, createdByRole: 'Tourist' }, {
    ...options,
    sort: { createdAt: -1 }
  });
};

module.exports = {
  getTouristProfile,
  updateTravelPreferences,
  viewMyBookings,
  viewMyItineraries,
};
