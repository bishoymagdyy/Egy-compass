const Landmark = require('../../landmark/landmark.model');
const TourGuideProfile = require('../../guide/guide.model');
const ApiError = require('../../../utils/ApiError');

/**
 * Given the total number of stops, return the package discount percentage.
 * 1 stop  = 0%
 * 2 stops = 5%
 * 3 stops = 10%
 * 4 stops = 15%
 * 5+ stops = 20% (Max Cap)
 */
const getPackageDiscount = (itemCount) => {
  if (itemCount < 2) return 0;
  const step = parseFloat(process.env.ITINERARY_DISCOUNT_STEP) || 0.05;
  const maxCap = parseFloat(process.env.ITINERARY_MAX_DISCOUNT) || 0.20;

  const discount = (itemCount - 1) * step;
  return Math.min(discount, maxCap);
};

/**
 * Calculate RAW BASE price for a single stop
 */
const calculateItemPrice = async (item) => {
  let price = 0;

  const landmark = await Landmark.findById(item.landmarkId).lean();
  if (!landmark) throw new ApiError(404, `Landmark ${item.landmarkId} not found`, 'ERR_LANDMARK_NOT_FOUND', { landmarkId: item.landmarkId });
  if (!landmark.isActive) throw new ApiError(400, `Landmark ${landmark.name} is currently inactive`, 'ERR_LANDMARK_INACTIVE', { name: landmark.name });

  price += (landmark.ticketPrice || 0);

  if (item.guideId) {
    const guide = await TourGuideProfile.findById(item.guideId).lean();
    if (!guide) throw new ApiError(404, `Guide ${item.guideId} not found`, 'ERR_GUIDE_NOT_FOUND', { guideId: item.guideId });

    const duration = item.durationMinutes || 120;
    price += (guide.hourlyRate || 0) * (duration / 60);
  }

  return price;
};

module.exports = {
  getPackageDiscount,
  calculateItemPrice
};
