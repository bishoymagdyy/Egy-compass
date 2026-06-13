const express = require('express');
const router = express.Router();
const itineraryController = require('./itinerary.controller');
const validate = require('../../middlewares/validate');
const { authenticate, optionalAuthenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const schemas = require('./itinerary.validator');

// ==========================================
// PUBLIC ROUTES
// ==========================================
router.get(
  '/discover',
  validate(schemas.discoverQuerySchema),
  itineraryController.discoverItineraries
);

// ==========================================
// TOURIST & PUBLIC ROUTES
// ==========================================

// Important: Specific static routes must come before parameter routes (/:id)
router.get(
  '/mine',
  authenticate,
  authorize('Tourist'),
  validate(schemas.listItinerariesQuerySchema),
  itineraryController.getMyItineraries
);

router.get(
  '/:id',
  optionalAuthenticate,
  itineraryController.getItineraryById
);

// ==========================================
// TOURIST ROUTES (Requires Auth)
// ==========================================

router.use(authenticate);
router.use(authorize('Tourist'));

router.post(
  '/',
  validate(schemas.createItinerarySchema),
  itineraryController.createItinerary
);

router.patch(
  '/:id',
  validate(schemas.updateItinerarySchema),
  itineraryController.updateItinerary
);

router.delete(
  '/:id',
  itineraryController.deleteItinerary
);

// Orchestration Endpoints
router.post(
  '/:id/book',
  itineraryController.bookItinerary
);

router.post(
  '/:id/cancel',
  itineraryController.cancelItinerary
);

// Social Endpoints
router.patch(
  '/:id/toggle-public',
  itineraryController.togglePublic
);

router.post(
  '/:id/clone',
  itineraryController.cloneItinerary
);

module.exports = router;
