const adminService = require('./admin.service');
const analyticsService = require('./analytics.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { localizeArray } = require('../../utils/localize');

/**
 * Get List of Pending Guide Applications with pagination
 */
const getPendingGuides = AsyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  
  const result = await adminService.getPendingGuides(page, limit);

  res.status(200).json(new ApiResponse(200, result, 'Pending guide applications fetched successfully'));
});

/**
 * Get Single Guide Profile by ID
 */
const getGuideProfile = AsyncHandler(async (req, res) => {
  const { profileId } = req.params;
  const lang = req.headers['accept-language']?.split(',')[0].substring(0, 2).toUpperCase() || 'EN';
  
  const profileDoc = await adminService.getGuideProfileById(profileId);
  const profile = profileDoc.toObject();
  
  // Localize assigned landmarks on the profile object natively
  if (profile.assignedLandmarks && profile.assignedLandmarks.length > 0) {
    profile.assignedLandmarks = localizeArray(profile.assignedLandmarks, lang);
  }
  
  res.status(200).json(new ApiResponse(200, { profile }, 'Guide profile fetched successfully'));
});

/**
 * Update Guide Profile (Admin)
 */
const updateGuideProfile = AsyncHandler(async (req, res) => {
  const { profileId } = req.params;
  const result = await adminService.updateGuideProfile(req.user.userId, profileId, req.body);

  res.status(200).json(new ApiResponse(200, result, 'Guide profile updated successfully.'));
});

/**
 * Approve a Guide Application
 */
const approveGuide = AsyncHandler(async (req, res) => {
  const { profileId } = req.params;
  const locale = req.locale;
  const result = await adminService.approveGuide(req.user.userId, profileId, locale);

  res.status(200).json(new ApiResponse(200, result, 'Guide application approved successfully. User role upgraded to Guide.'));
});

/**
 * Reject a Guide Application
 */
const rejectGuide = AsyncHandler(async (req, res) => {
  const { profileId } = req.params;
  const { reason } = req.body;
  const locale = req.locale;
  const profile = await adminService.rejectGuide(req.user.userId, profileId, reason, locale);

  res.status(200).json(new ApiResponse(200, { profile }, 'Guide application rejected successfully.'));
});

/**
 * Assign Landmarks to a Guide
 */
const assignLandmarksToGuide = AsyncHandler(async (req, res) => {
  const { profileId } = req.params;
  const result = await adminService.assignLandmarksToGuide(req.user.userId, profileId, req.body);

  res.status(200).json(new ApiResponse(200, result, 'Landmarks assigned to guide successfully.'));
});

/**
 * Remove Landmarks from a Guide
 */
const removeLandmarksFromGuide = AsyncHandler(async (req, res) => {
  const { profileId } = req.params;
  const result = await adminService.removeLandmarksFromGuide(req.user.userId, profileId, req.body);

  res.status(200).json(new ApiResponse(200, result, 'Landmarks removed from guide successfully.'));
});

// ==========================================
// ADMIN: ANALYTICS & REPORTS
// ==========================================

/**
 * Get Platform Overview KPIs
 */
const getPlatformOverview = AsyncHandler(async (req, res) => {
  const stats = await analyticsService.getPlatformOverview();
  res.status(200).json(new ApiResponse(200, stats, 'Platform overview stats fetched successfully'));
});

/**
 * Get Revenue Analytics (Chart Data)
 */
const getRevenueAnalytics = AsyncHandler(async (req, res) => {
  const { period, startDate, endDate } = req.query;
  const data = await analyticsService.getRevenueOverTime(period, startDate, endDate);
  res.status(200).json(new ApiResponse(200, data, `Revenue analytics (${period || 'monthly'}) fetched successfully`));
});

/**
 * Get Top Landmarks by Revenue
 */
const getTopLandmarks = AsyncHandler(async (req, res) => {
  console.log('[Admin] getTopLandmarks - req.locale:', req.locale, 'type:', typeof req.locale);
  const limit = parseInt(req.query.limit, 10) || 10;
  const data = await analyticsService.getTopLandmarks(limit, req.locale);
  res.status(200).json(new ApiResponse(200, data, 'Top landmarks analytics fetched successfully'));
});

/**
 * Get Guide Performance Leaderboard
 */
const getGuidePerformance = AsyncHandler(async (req, res) => {
  const data = await analyticsService.getGuidePerformance();
  res.status(200).json(new ApiResponse(200, data, 'Guide performance analytics fetched successfully'));
});

/**
 * Get User Growth Analytics
 */
const getUserGrowth = AsyncHandler(async (req, res) => {
  const { period, startDate, endDate } = req.query;
  const data = await analyticsService.getUserGrowth(period, startDate, endDate);
  res.status(200).json(new ApiResponse(200, data, `User growth analytics (${period || 'monthly'}) fetched successfully`));
});

/**
 * Get Paginated Users (Tourists)
 */
const getUsers = AsyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const search = req.query.search || '';
  
  const result = await adminService.getAllUsers(page, limit, search);
  res.status(200).json(new ApiResponse(200, result, 'Users fetched successfully'));
});

/**
 * Toggle User Suspension
 */
const toggleUserSuspension = AsyncHandler(async (req, res) => {
  const { userId } = req.params;
  const result = await adminService.toggleUserStatus(req.user.userId, userId);
  const statusStr = result.isSuspended ? 'suspended' : 'unsuspended';
  res.status(200).json(new ApiResponse(200, { user: result }, `User successfully ${statusStr}`));
});

/**
 * Get Single User Details
 */
const getUser = AsyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { activityPage, activityLimit } = req.query;
  
  const result = await adminService.getUserDetails(userId, { 
    activityPage, 
    activityLimit 
  });
  
  res.status(200).json(new ApiResponse(200, result, 'User details fetched successfully'));
});

module.exports = {
  getPendingGuides,
  getGuideProfile,
  updateGuideProfile,
  approveGuide,
  rejectGuide,
  assignLandmarksToGuide,
  removeLandmarksFromGuide,
  getPlatformOverview,
  getRevenueAnalytics,
  getTopLandmarks,
  getGuidePerformance,
  getUserGrowth,
  getUsers,
  toggleUserSuspension,
  getUser,
};
