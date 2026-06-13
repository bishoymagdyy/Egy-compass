const guideService = require('./guide.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { localize, localizeArray } = require('../../utils/localize');

/**
 * Apply to become a Tour Guide
 */
const apply = AsyncHandler(async (req, res) => {
  const profile = await guideService.applyToBecomeGuide(req.user.userId, req.body);

  res.status(201).json(new ApiResponse(201, { profile }, 'Your Guide application has been submitted successfully and is pending review.'));
});

/**
 * Get My Guide Profile
 */
const getMyProfile = AsyncHandler(async (req, res) => {
  let profile = await guideService.getGuideProfile(req.user.userId);
  profile = localize(profile, req.locale);
  
  res.status(200).json(new ApiResponse(200, { profile }, 'Guide profile fetched successfully'));
});

/**
 * Update Guide Schedule
 */
const updateSchedule = AsyncHandler(async (req, res) => {
  const profile = await guideService.updateGuideSchedule(req.user.userId, req.body);
  
  res.status(200).json(new ApiResponse(200, { profile }, 'Guide schedule updated successfully'));
});

/**
 * Update Guide Profile (Bio, Translations)
 */
const updateProfile = AsyncHandler(async (req, res) => {
  const profile = await guideService.updateGuideProfile(req.user.userId, req.body);
  
  res.status(200).json(new ApiResponse(200, { profile }, 'Guide profile updated successfully'));
});

/**
 * List Public Guides (Paginated)
 */
const listGuides = AsyncHandler(async (req, res) => {
  const result = await guideService.getGuides(req.query);
  if (result.results) {
    result.results = localizeArray(result.results, req.locale);
  }
  res.status(200).json(new ApiResponse(200, result, 'Guides fetched successfully'));
});

/**
 * Get Public Guide Profile
 */
const getGuide = AsyncHandler(async (req, res) => {
  let profile = await guideService.getGuideBySlug(req.params.slug);
  profile = localize(profile, req.locale);
  if (profile.assignedLandmarks && profile.assignedLandmarks.length > 0) {
    profile.assignedLandmarks = localizeArray(profile.assignedLandmarks, req.locale);
  }
  
  res.status(200).json(new ApiResponse(200, { profile }, 'Guide profile fetched successfully'));
});

module.exports = {
  apply,
  getMyProfile,
  updateSchedule,
  updateProfile,
  listGuides,
  getGuide,
};
