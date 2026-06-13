const express = require('express');
const validate = require('../../middlewares/validate');
const { authenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const adminValidator = require('./admin.validator');
const adminController = require('./admin.controller');

const router = express.Router();

/**
 * All admin routes require authentication AND Admin role
 */
router.use(authenticate);
router.use(authorize('Admin'));

/**
 * Get List of Pending Guide Applications
 */
router.get('/guides/pending', adminController.getPendingGuides);

/**
 * Get Single Guide Profile by ID
 */
router.get('/guides/:profileId', adminController.getGuideProfile);

/**
 * Update Guide Profile (Admin)
 */
const guideValidator = require('../guide/guide.validator');
router.patch(
  '/guides/:profileId/profile',
  validate(guideValidator.updateProfileSchema),
  adminController.updateGuideProfile
);

/**
 * Approve a Guide Application
 */
router.patch('/guides/:profileId/approve', adminController.approveGuide);

/**
 * Reject a Guide Application
 */
router.patch('/guides/:profileId/reject', validate(adminValidator.rejectGuideSchema), adminController.rejectGuide);

/**
 * Assign Landmarks to a Guide
 */
router.patch(
  '/guides/:profileId/landmarks',
  validate(adminValidator.assignLandmarksSchema),
  adminController.assignLandmarksToGuide
);

/**
 * Remove Landmarks from a Guide
 */
router.delete(
  '/guides/:profileId/landmarks',
  validate(adminValidator.assignLandmarksSchema),
  adminController.removeLandmarksFromGuide
);

// ==========================================
// ADMIN: USER MANAGEMENT
// ==========================================
router.get(
  '/users',
  validate(adminValidator.userQuerySchema, 'query'),
  adminController.getUsers
);

router.patch(
  '/users/:userId/suspend',
  validate(adminValidator.userParamsSchema, 'params'),
  adminController.toggleUserSuspension
);

router.get(
  '/users/:userId',
  validate(adminValidator.userParamsSchema, 'params'),
  adminController.getUser
);

// ==========================================
// ADMIN: ANALYTICS & REPORTS
// ==========================================
router.get('/analytics/overview', adminController.getPlatformOverview);
router.get('/analytics/revenue', adminController.getRevenueAnalytics);
router.get('/analytics/landmarks/top', adminController.getTopLandmarks);
router.get('/analytics/guides/performance', adminController.getGuidePerformance);
router.get('/analytics/users/growth', adminController.getUserGrowth);

// ==========================================
// ADMIN: ITINERARY MANAGEMENT
// ==========================================
const itineraryController = require('../itinerary/itinerary.controller');
const itinerarySchemas = require('../itinerary/itinerary.validator');

router.get(
  '/itineraries',
  validate(itinerarySchemas.adminListQuerySchema),
  itineraryController.getAllItineraries
);

router.get(
  '/itineraries/:id',
  validate(itinerarySchemas.adminItineraryParamsSchema, 'params'),
  itineraryController.getAdminItineraryById
);

router.post(
  '/itineraries',
  validate(itinerarySchemas.createFeaturedItinerarySchema),
  itineraryController.createFeaturedItinerary
);

router.patch(
  '/itineraries/:id',
  validate(itinerarySchemas.updateFeaturedSchema),
  itineraryController.updateFeaturedItinerary
);

router.delete(
  '/itineraries/:id',
  itineraryController.deleteFeaturedItinerary
);

router.patch(
  '/itineraries/:id/feature',
  itineraryController.toggleFeatured
);

module.exports = router;
