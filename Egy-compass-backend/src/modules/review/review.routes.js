const express = require('express');
const router = express.Router();
const reviewController = require('./review.controller');
const validate = require('../../middlewares/validate');
const reviewValidator = require('./review.validator');
const { authenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const rateLimit = require('express-rate-limit');

const flagLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 3, // Limit each IP to 3 flag requests per hour
  message: { message: 'Too many reviews flagged from this IP, please try again after an hour.' },
});

// ── PUBLIC ROUTES ──────────────────────────────────
router.get(
  '/target/:targetId',
  validate(reviewValidator.queryReviewSchema, 'query'),
  reviewController.getTargetReviews
);

// ── PROTECTED ROUTES ───────────────────────────────
router.use(authenticate);

// Tourist Only
router.post(
  '/',
  authorize('Tourist'),
  validate(reviewValidator.createReviewSchema, 'body'),
  reviewController.createReview
);

// Anyone Authenticated (Tourist/Guide)
router.patch(
  '/:id/flag',
  flagLimiter,
  validate(reviewValidator.flagReviewSchema, 'body'),
  reviewController.flagReview
);

// Delete (Service handles Owner/Admin check securely)
router.delete('/:id', reviewController.deleteReview);

// ── ADMIN ONLY ─────────────────────────────────────
router.get(
  '/',
  authorize('Admin'),
  validate(reviewValidator.queryAdminReviewSchema, 'query'),
  reviewController.getAdminReviews
);

router.patch(
  '/:id/approve',
  authorize('Admin'),
  reviewController.approveReview
);

module.exports = router;
