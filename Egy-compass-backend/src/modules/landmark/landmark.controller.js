const landmarkService = require('./landmark.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { localize, localizeArray } = require('../../utils/localize');

// --- PUBLIC ---

/**
 * List landmarks with pagination + filter by city/tag + text search
 */
const listLandmarks = AsyncHandler(async (req, res) => {
  const result = await landmarkService.getLandmarks(req.query, req.user?.role);

  result.results = localizeArray(result.results, req.locale);

  res.status(200).json(new ApiResponse(200, result, 'Landmarks fetched successfully'));
});

/**
 * Get full landmark detail by ID (Public)
 */
const getLandmark = AsyncHandler(async (req, res) => {
  const landmark = await landmarkService.getLandmarkById(req.params.id);

  const localized = localize(landmark, req.locale);

  res.status(200).json(new ApiResponse(200, { landmark: localized }, 'Landmark fetched successfully'));
});

/**
 * Get availability calendar for a landmark (Public)
 */
const getAvailability = AsyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const calendar = await landmarkService.getAvailabilityCalendar(req.params.id, from, to);
  res.status(200).json(new ApiResponse(200, calendar, 'Availability calendar fetched successfully'));
});

/**
 * Geo-search for nearby landmarks
 */
const getNearby = AsyncHandler(async (req, res) => {
  const { lat, lng, radius } = req.query;
  const landmarks = await landmarkService.getNearbyLandmarks(
    parseFloat(lat),
    parseFloat(lng),
    parseFloat(radius)
  );
  res.status(200).json(new ApiResponse(200, { landmarks }, 'Nearby landmarks fetched successfully'));
});

// --- ADMIN ---

/**
 * Create a new landmark (Admin only)
 */
const createLandmark = AsyncHandler(async (req, res) => {
  const landmark = await landmarkService.createLandmark(req.body);
  res.status(201).json(new ApiResponse(201, { landmark }, 'Landmark created successfully'));
});

/**
 * Update landmark info (Admin only)
 */
const updateLandmark = AsyncHandler(async (req, res) => {
  const landmark = await landmarkService.updateLandmark(req.params.id, req.body);
  const localized = localize(landmark, req.locale);
  res.status(200).json(new ApiResponse(200, { landmark: localized }, 'Landmark updated successfully'));
});

/**
 * Enable/disable a landmark (Admin only)
 */
const toggleActive = AsyncHandler(async (req, res) => {
  const landmark = await landmarkService.toggleActive(req.params.id);
  const msg = landmark.isActive ? 'Landmark activated' : 'Landmark deactivated';
  res.status(200).json(new ApiResponse(200, { landmark }, msg));
});

/**
 * Soft-delete a landmark (Admin only)
 */
const deleteLandmark = AsyncHandler(async (req, res) => {
  const result = await landmarkService.deleteLandmark(req.params.id);
  res.status(200).json(new ApiResponse(200, null, result.message));
});

/**
 * Explicitly restore a Landmark (Admin only)
 */
const restoreLandmark = AsyncHandler(async (req, res) => {
  const landmark = await landmarkService.restoreLandmark(req.params.id);
  res.status(200).json(new ApiResponse(200, { landmark }, 'Landmark restored successfully'));
});

/**
 * Get all authorized guides for a landmark (Public)
 */
const getLandmarkGuides = AsyncHandler(async (req, res) => {
  const result = await landmarkService.getGuidesForLandmark(req.params.id, req.query);
  res.status(200).json(new ApiResponse(200, result, 'Landmark guides fetched successfully'));
});

/**
 * AI Recommender Engine Controller
 */
const getSimilarLandmarks = AsyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 3;
  const similarities = await landmarkService.getSimilarLandmarks(req.params.id, limit);
  const localized = localizeArray(similarities, req.locale);

  res.status(200).json(new ApiResponse(200, { similarities: localized }, 'Similar landmarks calculated successfully'));
});

module.exports = {
  listLandmarks,
  getLandmark,
  getNearby,
  getAvailability,
  getLandmarkGuides,
  createLandmark,
  updateLandmark,
  toggleActive,
  deleteLandmark,
  restoreLandmark,
  getSimilarLandmarks,
};
