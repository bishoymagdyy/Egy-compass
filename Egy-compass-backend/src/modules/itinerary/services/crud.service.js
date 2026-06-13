const mongoose = require('mongoose');
const Itinerary = require('../itinerary.model');
const ApiError = require('../../../utils/ApiError');
const { calculateItemPrice } = require('./utils');
const { resolveId } = require('../../../utils/resolveId');

const createItinerary = async (touristId, data) => {
  // Sort items by visitOrder before calculating progressive discount
  if (data.items) {
    data.items.sort((a, b) => a.visitOrder - b.visitOrder);
  }

  const itemsWithPrices = await Promise.all(
    data.items.map(async (item) => {
      const estimatedPrice = await calculateItemPrice(item);
      return { ...item, estimatedPrice };
    })
  );

  const itinerary = await Itinerary.create({
    createdBy: touristId,
    createdByRole: 'Tourist',
    ...data,
    items: itemsWithPrices,
  });

  return itinerary;
};

const getMyItineraries = async (touristId, query) => {
  const { page = 1, limit = 10, status } = query;
  const filter = { createdBy: touristId, createdByRole: 'Tourist' };
  
  if (status) filter.status = status;

  const skip = (page - 1) * limit;

  const [itineraries, total] = await Promise.all([
    Itinerary.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .populate('items.landmarkId', 'name heroImageUrl ticketPrice location translations')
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

const getItineraryById = async (itineraryId, touristId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId)
    .populate('items.landmarkId', 'name heroImageUrl ticketPrice location translations')
    .populate('items.guideId', 'name rating hourlyRate avatar')
    .populate('createdBy', 'name')
    .lean();

  if (!itinerary) {
    throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  }

  const isOwner = touristId && (itinerary.createdBy?._id || itinerary.createdBy).toString() === touristId.toString();
  if (!isOwner && !itinerary.isPublic) {
    throw new ApiError(403, 'Unauthorized access to this itinerary', 'ERR_UNAUTHORIZED_ACCESS_TO_THIS_ITINERARY');
  }

  return itinerary;
};

const updateItinerary = async (itineraryId, touristId, data) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId);
  
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdBy.toString() !== touristId.toString()) {
    throw new ApiError(403, 'Not authorized to update this itinerary', 'ERR_NOT_AUTHORIZED_TO_UPDATE_THIS_ITINERARY');
  }
  if (itinerary.status !== 'Draft') {
    throw new ApiError(400, 'Only Draft itineraries can be modified', 'ERR_ONLY_DRAFT_ITINERARIES_CAN_BE_MODIFIED');
  }

  if (data.items) {
    data.items.sort((a, b) => a.visitOrder - b.visitOrder);
    data.items = await Promise.all(
      data.items.map(async (item) => {
        const estimatedPrice = await calculateItemPrice(item);
        return { ...item, estimatedPrice };
      })
    );
  }

  Object.assign(itinerary, data);
  await itinerary.save(); 

  return itinerary;
};

const deleteItinerary = async (itineraryId, touristId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId);
  
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdBy.toString() !== touristId.toString()) {
    throw new ApiError(403, 'Not authorized to delete this itinerary', 'ERR_NOT_AUTHORIZED_TO_DELETE_THIS_ITINERARY');
  }
  if (itinerary.status === 'Confirmed') {
    throw new ApiError(400, 'Cannot delete a confirmed itinerary. Cancel it first to release all linked bookings.', 'ERR_CANNOT_DELETE_A_CONFIRMED_ITINERARY_CANCEL_IT_FIRST_TO_RELEASE_ALL_LINKED_BOOKINGS');
  }

  await Itinerary.findByIdAndDelete(itineraryId);
  return { success: true, message: 'Itinerary deleted successfully' };
};

module.exports = {
  createItinerary,
  getMyItineraries,
  getItineraryById,
  updateItinerary,
  deleteItinerary,
};
