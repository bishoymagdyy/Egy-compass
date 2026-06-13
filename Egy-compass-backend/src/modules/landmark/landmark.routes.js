const express = require('express');
const validate = require('../../middlewares/validate');
const { authenticate, optionalAuthenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const landmarkValidator = require('./landmark.validator');
const landmarkController = require('./landmark.controller');

const router = express.Router();

// ── PUBLIC ROUTES ──────────────────────────────────
// List and search
router.get(
  '/',
  optionalAuthenticate,
  validate(landmarkValidator.listLandmarksQuerySchema, 'query'),
  landmarkController.listLandmarks
);

// Nearby (Geo-search)
// IMPORTANT: /nearby must come BEFORE /:id to avoid collision
router.get(
  '/nearby',
  validate(landmarkValidator.nearbyQuerySchema, 'query'),
  landmarkController.getNearby
);

// Detail & Availability
router.get(
  '/:id/availability',
  validate(landmarkValidator.getAvailabilitySchema, 'query'),
  landmarkController.getAvailability
);

// AI Recommendation Route
router.get('/:id/similar', landmarkController.getSimilarLandmarks);

router.get('/:id', landmarkController.getLandmark);
router.get(
  '/:id/guides',
  validate(landmarkValidator.getLandmarkGuidesQuerySchema, 'query'),
  landmarkController.getLandmarkGuides
);

// ── ADMIN ROUTES ───────────────────────────────────
// Require Authentication and Admin role for these
router.use(authenticate, authorize('Admin'));

router.post(
  '/',
  validate(landmarkValidator.createLandmarkSchema, 'body'),
  landmarkController.createLandmark
);

router.put(
  '/:id',
  validate(landmarkValidator.updateLandmarkSchema, 'body'),
  landmarkController.updateLandmark
);

router.patch(
  '/:id/toggle-active',
  landmarkController.toggleActive
);

router.patch(
  '/:id/restore',
  landmarkController.restoreLandmark
);

router.delete(
  '/:id',
  landmarkController.deleteLandmark
);

module.exports = router;
