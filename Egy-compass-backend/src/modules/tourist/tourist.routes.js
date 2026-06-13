const express = require('express');
const { authenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const validate = require('../../middlewares/validate');
const touristValidator = require('./tourist.validator');
const touristController = require('./tourist.controller');

const router = express.Router();

router.use(authenticate, authorize('Tourist'));

router.get('/profile', touristController.getTouristProfile);
router.put('/preferences', validate(touristValidator.updatePreferencesSchema), touristController.updateTravelPreferences);
router.get('/bookings', touristController.viewMyBookings);
router.get('/itineraries', touristController.viewMyItineraries);

module.exports = router;
