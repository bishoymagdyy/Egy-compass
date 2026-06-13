const reviewService = require('./review.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

exports.createReview = AsyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user.userId, req.body);
  res.status(201).json(new ApiResponse(201, review, 'Review submitted successfully'));
});

exports.getTargetReviews = AsyncHandler(async (req, res) => {
  const data = await reviewService.getTargetReviews(req.params.targetId, req.query);
  res.status(200).json(new ApiResponse(200, data, 'Reviews fetched successfully'));
});

exports.deleteReview = AsyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.params.id, req.user);
  res.status(200).json(new ApiResponse(200, null, 'Review deleted successfully'));
});

exports.flagReview = AsyncHandler(async (req, res) => {
  const result = await reviewService.flagReview(req.params.id, req.body.reason);
  res.status(200).json(new ApiResponse(200, result, 'Review flagged successfully'));
});

exports.approveReview = AsyncHandler(async (req, res) => {
  const review = await reviewService.approveReview(req.params.id);
  res.status(200).json(new ApiResponse(200, review, 'Review approved and restored successfully'));
});

exports.getAdminReviews = AsyncHandler(async (req, res) => {
  const data = await reviewService.getAdminReviews(req.query);
  res.status(200).json(new ApiResponse(200, data, 'All reviews fetched successfully'));
});
