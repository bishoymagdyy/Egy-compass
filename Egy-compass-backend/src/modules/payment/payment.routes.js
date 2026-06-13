const express = require('express');
const router = express.Router();
const paymentController = require('./payment.controller');
const validate = require('../../middlewares/validate');
const paymentValidator = require('./payment.validator');
const { authenticate } = require('../../middlewares/authenticate');

// Generate checkout URL/token (Protected - Must belong to user)
router.post(
  '/checkout',
  authenticate, // Ensure user is logged in
  validate(paymentValidator.checkoutSchema),
  paymentController.checkout
);

// Accept webhook hits from Paymob (Public)
router.post(
  '/webhook',
  paymentController.paymobWebhook
);

// Local Development Bypass (Simulation)
if (process.env.NODE_ENV !== 'production') {
  router.post('/simulate', authenticate, paymentController.simulatePayment);
}

module.exports = router;
