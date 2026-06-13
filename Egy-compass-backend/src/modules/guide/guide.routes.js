const express = require('express');
const validate = require('../../middlewares/validate');
const { authenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const guideValidator = require('./guide.validator');
const guideController = require('./guide.controller');

const router = express.Router();

/**
 * Public Guide Browsing
 */
router.get('/', guideController.listGuides);

// Specific routes MUST go before /:slug
router.get('/me', authenticate, guideController.getMyProfile);

router.get('/:slug', guideController.getGuide);

/**
 * All guide routes below require authentication
 */
router.use(authenticate);

/**
 * Apply to become a Tour Guide
 */
router.post('/apply', validate(guideValidator.applyGuideSchema), guideController.apply);

/**
 * Update My Schedule (Guide Only)
 */
router.patch(
  '/me/schedule',
  authorize('Guide'),
  validate(guideValidator.updateScheduleSchema),
  guideController.updateSchedule
);

/**
 * Update My Profile (Guide Only)
 */
router.patch(
  '/me/profile',
  authorize('Guide'),
  validate(guideValidator.updateProfileSchema),
  guideController.updateProfile
);

module.exports = router;
