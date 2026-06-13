const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const itineraryService = require('./itinerary.service');
const { localize, localizeArray } = require('../../utils/localize');

// ==========================================
// HELPERS
// ==========================================

/**
 * Helper: Localizes the itinerary itself AND its populated landmark objects
 */
const localizeItineraryData = (itineraryRaw, locale) => {
  if (!itineraryRaw) return itineraryRaw;
  
  // Localize the main itinerary (title, description)
  const itinerary = localize(itineraryRaw, locale);
  
  // Localize the nested landmarks
  if (itinerary && itinerary.items) {
    itinerary.items = itinerary.items.map(item => {
      if (item.landmarkId) {
        item.landmarkId = localize(item.landmarkId, locale);
      }
      return item;
    });
  }
  return itinerary;
};

// ==========================================
// PUBLIC & DISCOVERY CONTROLLERS
// ==========================================

const discoverItineraries = AsyncHandler(async (req, res) => {
  const data = await itineraryService.discoverPublicItineraries(req.query);
  
  // Localize landmarks and titles in results
  if (data.results) {
    data.results = data.results.map(itin => localizeItineraryData(itin, req.locale));
  }
  
  res.status(200).json(new ApiResponse(200, data, 'Public itineraries retrieved successfully'));
});

// ==========================================
// TOURIST CONTROLLERS
// ==========================================

const createItinerary = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.createItinerary(req.user.userId, req.body);
  res.status(201).json(new ApiResponse(201, itinerary, 'Itinerary draft created successfully'));
});

const getMyItineraries = AsyncHandler(async (req, res) => {
  const data = await itineraryService.getMyItineraries(req.user.userId, req.query);
  
  // Localize landmark names
  if (data.results) {
    data.results = data.results.map(itin => localizeItineraryData(itin, req.locale));
  }
  
  res.status(200).json(new ApiResponse(200, data, 'Your itineraries retrieved successfully'));
});

const getItineraryById = AsyncHandler(async (req, res) => {
  // If the user isn't logged in, pass null so the service treats them as a public visitor
  const userId = req.user ? req.user.userId : null;
  const itinerary = await itineraryService.getItineraryById(req.params.id, userId);
  
  // Localize landmark names and itinerary title in the returned object
  const localizedItinerary = localizeItineraryData(itinerary, req.locale);
  
  res.status(200).json(new ApiResponse(200, localizedItinerary, 'Itinerary retrieved successfully'));
});

const updateItinerary = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.updateItinerary(req.params.id, req.user.userId, req.body);
  res.status(200).json(new ApiResponse(200, itinerary, 'Itinerary updated successfully'));
});

const deleteItinerary = AsyncHandler(async (req, res) => {
  const result = await itineraryService.deleteItinerary(req.params.id, req.user.userId);
  res.status(200).json(new ApiResponse(200, result, 'Itinerary deleted successfully'));
});

const bookItinerary = AsyncHandler(async (req, res) => {
  const { groupSize } = req.body;
  const itinerary = await itineraryService.bookItinerary(req.params.id, req.user.userId, groupSize);
  res.status(200).json(new ApiResponse(200, itinerary, 'Itinerary booked successfully'));
});

const cancelItinerary = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.cancelItinerary(req.params.id, req.user.userId);
  res.status(200).json(new ApiResponse(200, itinerary, 'Itinerary and all child bookings cancelled successfully'));
});

const cloneItinerary = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.cloneItinerary(req.params.id, req.user.userId);
  res.status(201).json(new ApiResponse(201, itinerary, 'Itinerary cloned successfully to your drafts'));
});

const togglePublic = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.togglePublic(req.params.id, req.user.userId);
  res.status(200).json(new ApiResponse(200, itinerary, 'Itinerary public status toggled'));
});

// ==========================================
// ADMIN CONTROLLERS
// ==========================================

const createFeaturedItinerary = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.createFeaturedItinerary(req.user.userId, req.body);
  res.status(201).json(new ApiResponse(201, itinerary, 'Featured itinerary created successfully'));
});

const getAllItineraries = AsyncHandler(async (req, res) => {
  const data = await itineraryService.getAllItineraries(req.query);
  
  // Localize landmark names and titles
  if (data.results) {
    data.results = data.results.map(itin => localizeItineraryData(itin, req.locale));
  }
  
  res.status(200).json(new ApiResponse(200, data, 'All itineraries retrieved successfully'));
});

const getAdminItineraryById = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.getAdminItineraryById(req.params.id);
  
  // Localize landmark names and titles
  const localizedItinerary = localizeItineraryData(itinerary, req.locale);
  
  res.status(200).json(new ApiResponse(200, localizedItinerary, 'Itinerary retrieved successfully'));
});

const updateFeaturedItinerary = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.updateFeaturedItinerary(req.params.id, req.body);
  res.status(200).json(new ApiResponse(200, itinerary, 'Featured itinerary updated successfully'));
});

const deleteFeaturedItinerary = AsyncHandler(async (req, res) => {
  const result = await itineraryService.deleteFeaturedItinerary(req.params.id);
  res.status(200).json(new ApiResponse(200, result, 'Featured itinerary deleted successfully'));
});

const toggleFeatured = AsyncHandler(async (req, res) => {
  const itinerary = await itineraryService.toggleFeatured(req.params.id);
  res.status(200).json(new ApiResponse(200, itinerary, 'Itinerary featured status toggled'));
});

module.exports = {
  discoverItineraries,
  createItinerary,
  getMyItineraries,
  getItineraryById,
  updateItinerary,
  deleteItinerary,
  bookItinerary,
  cancelItinerary,
  cloneItinerary,
  togglePublic,
  createFeaturedItinerary,
  getAllItineraries,
  getAdminItineraryById,
  updateFeaturedItinerary,
  deleteFeaturedItinerary,
  toggleFeatured
};
