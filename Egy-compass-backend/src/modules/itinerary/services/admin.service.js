const Itinerary = require('../itinerary.model');
const ApiError = require('../../../utils/ApiError');
const { calculateItemPrice } = require('./utils');
const { resolveId } = require('../../../utils/resolveId');

const createFeaturedItinerary = async (adminId, data) => {
  if (data.items) {
    data.items.sort((a, b) => a.visitOrder - b.visitOrder);
  }

  const itemsWithPrices = await Promise.all(
    data.items.map(async (item) => {
      const estimatedPrice = await calculateItemPrice(item);
      return { ...item, estimatedPrice, date: null, time: null, guideId: null }; 
    })
  );

  const itinerary = await Itinerary.create({
    createdBy: adminId,
    createdByRole: 'Admin',
    isPublic: true,
    isFeatured: true,
    status: 'Draft',
    ...data,
    items: itemsWithPrices,
  });

  return itinerary;
};

const getAllItineraries = async (query) => {
  const { page = 1, limit = 10, status, isFeatured, createdByRole } = query;
  const filter = {};
  
  if (status) filter.status = status;
  if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';
  if (createdByRole) filter.createdByRole = createdByRole;

  const skip = (page - 1) * limit;

  const [itineraries, total] = await Promise.all([
    Itinerary.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email role')
      .lean(),
    Itinerary.countDocuments(filter)
  ]);

  return {
    results: itineraries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    }
  };
};

const getAdminItineraryById = async (itineraryId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId)
    .populate('createdBy', 'name email role')
    .populate('items.landmarkId', 'name heroImageUrl ticketPrice location translations')
    .populate('items.guideId', 'name rating hourlyRate avatar')
    .lean();

  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');

  return itinerary;
};

const updateFeaturedItinerary = async (itineraryId, data) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId);
  
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdByRole !== 'Admin') {
    throw new ApiError(400, 'Cannot update a Tourist-created itinerary via the Featured endpoint', 'ERR_CANNOT_UPDATE_A_TOURIST_CREATED_ITINERARY_VIA_THE_FEATURED_ENDPOINT');
  }

  if (data.items) {
    data.items.sort((a, b) => a.visitOrder - b.visitOrder);
    data.items = await Promise.all(
      data.items.map(async (item) => {
        const estimatedPrice = await calculateItemPrice(item);
        return { ...item, estimatedPrice, date: null, time: null, guideId: null }; 
      })
    );
  }

  Object.assign(itinerary, data);
  await itinerary.save();
  return itinerary;
};

const deleteFeaturedItinerary = async (itineraryId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId);
  
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdByRole !== 'Admin') {
    throw new ApiError(403, 'Cannot delete a Tourist-owned itinerary via this function. Use normal deletion.', 'ERR_CANNOT_DELETE_A_TOURIST_OWNED_ITINERARY_VIA_THIS_FUNCTION_USE_NORMAL_DELETION');
  }
  if (itinerary.status === 'Confirmed') {
    throw new ApiError(400, 'Cannot delete a confirmed itinerary.', 'ERR_CANNOT_DELETE_A_CONFIRMED_ITINERARY');
  }

  await Itinerary.findByIdAndDelete(itineraryId);
  return { success: true, message: 'Featured Itinerary deleted successfully' };
};

const toggleFeatured = async (itineraryId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId);
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');

  itinerary.isFeatured = !itinerary.isFeatured;
  
  if (itinerary.isFeatured) {
    itinerary.isPublic = true;
  }

  await itinerary.save();
  return itinerary;
};

module.exports = {
  createFeaturedItinerary,
  getAllItineraries,
  getAdminItineraryById,
  updateFeaturedItinerary,
  deleteFeaturedItinerary,
  toggleFeatured
};
