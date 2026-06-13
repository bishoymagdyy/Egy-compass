const mongoose = require('mongoose');
const ReviewRating = require('./review.model');
const TourBooking = require('../booking/booking.model');
const Landmark = require('../landmark/landmark.model');
const TourGuideProfile = require('../guide/guide.model');
const ApiError = require('../../utils/ApiError');
const paginate = require('../../utils/paginate');

/**
 * Recalculate average rating for a target AND update their profile instantly.
 */
const _recalculateTargetRating = async (targetId, targetType, session = null) => {
  // MongoDB Aggregation to get exact current average
  const stats = await ReviewRating.aggregate([
    { $match: { targetId: new mongoose.Types.ObjectId(targetId), targetType, isApproved: true } },
    { $group: { _id: '$targetId', avgRating: { $avg: '$ratingScore' }, nRating: { $sum: 1 } } }
  ]).session(session);

  const averageRating = stats.length > 0 ? parseFloat(stats[0].avgRating.toFixed(1)) : 0;
  const reviewCount = stats.length > 0 ? stats[0].nRating : 0;

  // Store it permanently on the parent document
  if (targetType === 'Landmark') {
    await Landmark.findByIdAndUpdate(targetId, { averageRating, reviewCount }, { session });
  } else if (targetType === 'Guide') {
    await TourGuideProfile.findByIdAndUpdate(targetId, { rating: averageRating, reviewCount }, { session });
  }
};

/**
 * Strict Security Guard: User must have COMPLETED a booking to review.
 */
const _enforceBookingEligibility = async (userId, targetId, targetType) => {
  const query = {
    touristId: userId,
    status: 'Completed' // Very strict rule: Must have actually finished the tour
  };

  if (targetType === 'Landmark') {
    query.landmarkId = targetId;
  } else if (targetType === 'Guide') {
    query.guideId = targetId;
  }

  const hasTicket = await TourBooking.exists(query);
  if (!hasTicket) {
    throw new ApiError(403, `You must participate in a 'Completed' tour before reviewing this ${targetType}`, 'ERR_TOUR_NOT_COMPLETED', { targetType });
  }
};

/**
 * 1. Create a Review
 */
const createReview = async (userId, data) => {
  const { targetId, targetType, ratingScore, comment } = data;

  // Verify target existence
  if (targetType === 'Landmark') {
    const exists = await Landmark.exists({ _id: targetId });
    if (!exists) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');
  } else {
    const exists = await TourGuideProfile.exists({ _id: targetId });
    if (!exists) throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
  }

  // Enforce Purchase History
  await _enforceBookingEligibility(userId, targetId, targetType);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const review = await ReviewRating.create([{
      reviewerId: userId,
      targetId,
      targetType,
      ratingScore,
      comment
    }], { session });

    await _recalculateTargetRating(targetId, targetType, session);
    
    await session.commitTransaction();
    return review[0];
  } catch (error) {
    await session.abortTransaction();
    if (error.code === 11000) {
      throw new ApiError(400, `You have already reviewed this ${targetType}. Please edit your existing review instead.`, 'ERR_ALREADY_REVIEWED', { targetType });
    }
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * 2. Get Public Reviews for a Target
 */
const getTargetReviews = async (targetId, filters) => {
  const { page = 1, limit = 10, sort } = filters;
  const tid = new mongoose.Types.ObjectId(targetId);
  
  const query = { targetId: tid, isApproved: true };
  let sortOption = { createdAt: -1 };
  
  if (sort === 'top') sortOption = { ratingScore: -1, createdAt: -1 };
  if (sort === 'lowest') sortOption = { ratingScore: 1, createdAt: -1 };

  // Run pagination and summary in parallel
  const [paginatedResults, summaryStats] = await Promise.all([
    paginate(ReviewRating, query, {
      page,
      limit,
      populate: { path: 'reviewerId', select: 'firstName lastName profilePhoto' },
      sort: sortOption
    }),
    
    ReviewRating.aggregate([
      { $match: query },
      { 
        $group: { 
          _id: null, 
          avgRating: { $avg: '$ratingScore' }, 
          totalCount: { $sum: 1 },
          distribution: {
            $push: '$ratingScore'
          }
        }
      },
      {
        $project: {
          _id: 0,
          averageRating: { $round: ['$avgRating', 1] },
          totalCount: 1,
          counts: {
            $arrayToObject: {
              $map: {
                input: [5, 4, 3, 2, 1],
                as: 'star',
                in: {
                  k: { $toString: '$$star' },
                  v: {
                    $size: {
                      $filter: {
                        input: '$distribution',
                        as: 'score',
                        cond: { $eq: ['$$score', '$$star'] }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ])
  ]);

  const summary = summaryStats.length > 0 ? summaryStats[0] : { 
    averageRating: 0, 
    totalCount: 0, 
    counts: { "5": 0, "4": 0, "3": 0, "2": 0, "1": 0 } 
  };

  return {
    ...paginatedResults,
    summary
  };
};

/**
 * 3. Delete a Review (Owner or Admin)
 */
const deleteReview = async (reviewId, user) => {
  const review = await ReviewRating.findById(reviewId);
  if (!review) throw new ApiError(404, 'Review not found', 'ERR_REVIEW_NOT_FOUND');

  if (user.role !== 'Admin' && review.reviewerId.toString() !== user.userId) {
    throw new ApiError(403, 'Not authorized to delete this review', 'ERR_UNAUTHORIZED');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await ReviewRating.findByIdAndDelete(reviewId).session(session);
    await _recalculateTargetRating(review.targetId, review.targetType, session);
    
    await session.commitTransaction();
    return { success: true };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * 4. Flag a Review
 */
const flagReview = async (reviewId, reason) => {
  // In a real app we might log the reason to a ModerationModel.
  // For now, we instantly flag it for Admin review.
  const review = await ReviewRating.findByIdAndUpdate(
    reviewId, 
    { isFlagged: true, isApproved: false }, 
    { new: true }
  );
  if (!review) throw new ApiError(404, 'Review not found', 'ERR_REVIEW_NOT_FOUND');

  // Since it's no longer approved, it shouldn't count in the average. Recalculate.
  await _recalculateTargetRating(review.targetId, review.targetType);

  return { success: true, message: 'Review flagged for moderation' };
};

/**
 * 5. Admin Approve/Clear Flag
 */
const approveReview = async (reviewId) => {
  const review = await ReviewRating.findByIdAndUpdate(
    reviewId, 
    { isFlagged: false, isApproved: true }, 
    { new: true }
  );
  if (!review) throw new ApiError(404, 'Review not found', 'ERR_REVIEW_NOT_FOUND');

  // Once approved again, it counts towards the average. Recalculate.
  await _recalculateTargetRating(review.targetId, review.targetType);

  return review;
};

/**
 * 6. Get All Reviews (Admin View)
 */
const getAdminReviews = async (filters) => {
  const { page = 1, limit = 10, sort, targetType, isFlagged, isApproved } = filters;
  
  const query = {};
  if (targetType) query.targetType = targetType;
  if (isFlagged !== undefined) query.isFlagged = isFlagged;
  if (isApproved !== undefined) query.isApproved = isApproved;

  let sortOption = { createdAt: -1 };
  if (sort === 'top') sortOption = { ratingScore: -1, createdAt: -1 };
  if (sort === 'lowest') sortOption = { ratingScore: 1, createdAt: -1 };

  const paginatedData = await paginate(ReviewRating, query, {
    page,
    limit,
    populate: { path: 'reviewerId', select: 'firstName lastName profilePhoto' },
    sort: sortOption
  });

  // Batch populate target names for the current page
  const landmarkIds = [];
  const guideIds = [];

  paginatedData.results.forEach(review => {
    if (review.targetType === 'Landmark') landmarkIds.push(review.targetId);
    else if (review.targetType === 'Guide') guideIds.push(review.targetId);
  });

  const [landmarks, guides] = await Promise.all([
    landmarkIds.length ? Landmark.find({ _id: { $in: landmarkIds } }, 'name translations').lean() : [],
    guideIds.length ? TourGuideProfile.find({ _id: { $in: guideIds } }, 'name').lean() : []
  ]);

  const targetMap = new Map();
  landmarks.forEach(l => {
    // For landmarks, use the name (already has default from translations in many cases)
    targetMap.set(l._id.toString(), l.name);
  });
  guides.forEach(g => {
    targetMap.set(g._id.toString(), g.name);
  });

  paginatedData.results = paginatedData.results.map(review => {
    const raw = review.toObject();
    raw.targetName = targetMap.get(review.targetId.toString()) || 'Unknown Entity';
    return raw;
  });

  return paginatedData;
};

module.exports = {
  createReview,
  getTargetReviews,
  deleteReview,
  flagReview,
  approveReview,
  getAdminReviews
};
