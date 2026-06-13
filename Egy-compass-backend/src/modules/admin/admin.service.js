const mongoose = require('mongoose');
const TourGuideProfile = require('../guide/guide.model');
const Landmark = require('../landmark/landmark.model');
const User = require('../auth/auth.model');
const AuditLog = require('./audit.model');
const TourBooking = require('../booking/booking.model');
const ApiError = require('../../utils/ApiError');
const logger = require('../../config/logger');
const paginate = require('../../utils/paginate');
const notificationService = require('../notification/notification.service');
const { resolveId, resolveIds } = require('../../utils/resolveId');

/**
 * Get all pending guide applications with pagination
 */
const getPendingGuides = async (page = 1, limit = 10) => {
  return await paginate(TourGuideProfile, { licenseStatus: 'Pending' }, {
    page,
    limit,
    populate: { path: 'userId', select: 'firstName lastName email' },
  });
};

/**
 * Get a single Guide Profile by ID
 */
const getGuideProfileById = async (profileId) => {
  profileId = await resolveId(TourGuideProfile, profileId);
  const profile = await TourGuideProfile.findById(profileId)
    .populate('userId', 'firstName lastName email profileImage role isActive')
    .populate('assignedLandmarks', 'name _id isActive translations');
    
  if (!profile) {
    throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
  }
  return profile;
};

/**
 * Approve a Guide Application (Atomic Transaction)
 * @param {string} adminId - Admin's user ID
 * @param {string} profileId - Guide profile ID
 * @param {string} locale - Admin's language preference
 */
const approveGuide = async (adminId, profileId, locale = 'EN') => {
  profileId = await resolveId(TourGuideProfile, profileId);
  const profile = await TourGuideProfile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
  }

  // Idempotency: Prevent double approval
  if (profile.licenseStatus !== 'Pending') {
    throw new ApiError(400, `Cannot approve profile with status: ${profile.licenseStatus}`, 'ERR_CANNOT_APPROVE_PROFILE_WITH_STATUS_PROFILE_LICENSESTATUS');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Update Profile Status
    profile.licenseStatus = 'Approved';
    await profile.save({ session });

    // 2. Upgrade User Role & Increment Token Version (Force Logout)
    const user = await User.findById(profile.userId);
    if (!user) throw new ApiError(404, 'Associated user not found', 'ERR_ASSOCIATED_USER_NOT_FOUND');

    user.role = 'Guide';
    user.tokenVersion += 1;
    await user.save({ session });

    // 3. Create Audit Log Entry
    await AuditLog.create([{
      userId: user._id,
      adminId,
      action: 'GUIDE_APPROVED',
      metadata: { profileId: profile._id },
    }], { session });

    await session.commitTransaction();
    logger.info(`Guide ${user.email} approved by admin ${adminId}`);

    // Async Notification
    notificationService.notifyGuideApproved(user._id, locale).catch(console.error);

    return { user, profile };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    logger.error(`Failed to approve guide ${profileId}: ${error.message}`);
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Reject a Guide Application
 * @param {string} adminId - Admin's user ID
 * @param {string} profileId - Guide profile ID
 * @param {string} reason - Rejection reason
 * @param {string} locale - Admin's language preference
 */
const rejectGuide = async (adminId, profileId, reason, locale = 'EN') => {
  profileId = await resolveId(TourGuideProfile, profileId);
  const profile = await TourGuideProfile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
  }

  if (profile.licenseStatus !== 'Pending') {
    throw new ApiError(400, `Cannot reject profile with status: ${profile.licenseStatus}`, 'ERR_CANNOT_REJECT_PROFILE_WITH_STATUS_PROFILE_LICENSESTATUS');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    profile.licenseStatus = 'Rejected';
    await profile.save({ session });

    await AuditLog.create([{
      userId: profile.userId,
      adminId,
      action: 'GUIDE_REJECTED',
      metadata: { profileId: profile._id, reason },
    }], { session });

    await session.commitTransaction();
    logger.info(`Guide application ${profileId} rejected by admin ${adminId}`);

    // Async Notification
    notificationService.notifyGuideRejected(profile.userId, locale).catch(console.error);
    
    return profile;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    logger.error(`Failed to reject guide ${profileId}: ${error.message}`);
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Update a Guide Profile
 */
const updateGuideProfile = async (adminId, profileId, profileData) => {
  profileId = await resolveId(TourGuideProfile, profileId);
  const profile = await TourGuideProfile.findById(profileId);
  if (!profile) throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    Object.assign(profile, profileData);
    await profile.save({ session });

    await AuditLog.create([{
      userId: profile.userId,
      adminId,
      action: 'GUIDE_PROFILE_UPDATED',
      metadata: { profileId },
    }], { session });

    await session.commitTransaction();
    logger.info(`Admin ${adminId} updated guide profile ${profileId}`);

    return profile;
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Assign Landmarks to a Guide (Selective or Bulk)
 */
const assignLandmarksToGuide = async (adminId, profileId, { landmarkIds, assignAll }) => {
  profileId = await resolveId(TourGuideProfile, profileId);

  const profile = await TourGuideProfile.findById(profileId);
  if (!profile) throw new ApiError(404, 'Tour guide profile not found', 'ERR_TOUR_GUIDE_PROFILE_NOT_FOUND');

  let finalLandmarkIds = await resolveIds(Landmark, landmarkIds || []);

  if (assignAll) {
    const allLandmarks = await Landmark.find({ isActive: true }).select('_id');
    finalLandmarkIds = allLandmarks.map(l => l._id);
  }

  if (finalLandmarkIds.length === 0) {
    throw new ApiError(400, 'No landmarks identified for assignment', 'ERR_NO_LANDMARKS_IDENTIFIED_FOR_ASSIGNMENT');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    await TourGuideProfile.findByIdAndUpdate(
      profileId,
      { $addToSet: { assignedLandmarks: { $each: finalLandmarkIds } } },
      { session }
    );

    await AuditLog.create([{
      userId: profile.userId,
      adminId,
      action: assignAll ? 'GUIDE_ASSIGN_ALL_LANDMARKS' : 'GUIDE_ASSIGN_LANDMARKS',
      metadata: { profileId, landmarkCount: finalLandmarkIds.length },
    }], { session });

    await session.commitTransaction();
    logger.info(`Admin ${adminId} assigned ${finalLandmarkIds.length} landmarks to guide ${profileId}`);

    return { assignedCount: finalLandmarkIds.length };
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Remove Landmarks from a Guide
 */
const removeLandmarksFromGuide = async (adminId, profileId, { landmarkIds, removeAll }) => {
  profileId = await resolveId(TourGuideProfile, profileId);

  const profile = await TourGuideProfile.findById(profileId);
  if (!profile) throw new ApiError(404, 'Tour guide profile not found', 'ERR_TOUR_GUIDE_PROFILE_NOT_FOUND');

  const finalLandmarkIds = await resolveIds(Landmark, landmarkIds || []);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (removeAll) {
      // Clear all landmarks
      await TourGuideProfile.findByIdAndUpdate(
        profileId,
        { $set: { assignedLandmarks: [] } },
        { session }
      );
    } else {
      // Update profile using $pull to remove items
      await TourGuideProfile.findByIdAndUpdate(
        profileId,
        { $pull: { assignedLandmarks: { $in: finalLandmarkIds } } },
        { session }
      );
    }

    // Create Audit Log
    await AuditLog.create([{
      userId: profile.userId,
      adminId,
      action: removeAll ? 'GUIDE_REMOVE_ALL_LANDMARKS' : 'GUIDE_REMOVE_LANDMARKS',
      metadata: { profileId, landmarkCount: removeAll ? 'ALL' : finalLandmarkIds.length },
    }], { session });

    await session.commitTransaction();
    logger.info(`Admin ${adminId} removed ${removeAll ? 'ALL' : finalLandmarkIds.length} landmarks from guide ${profileId}`);

    return { success: true, removedCount: removeAll ? 'ALL' : finalLandmarkIds.length };
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Get all Tourist Users with Pagination and Search
 */
const getAllUsers = async (page = 1, limit = 10, search = '') => {
  const query = { role: 'Tourist' };
  
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  
  return await paginate(User, query, {
    page,
    limit,
    sort: { createdAt: -1 },
    select: '-passwordHash -__v'
  });
};

/**
 * Toggle User Suspension Status
 */
const toggleUserStatus = async (adminId, userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');
  if (user.role !== 'Tourist') throw new ApiError(400, 'Only Tourist users can be suspended from this interface', 'ERR_ONLY_TOURIST_USERS_CAN_BE_SUSPENDED_FROM_THIS_INTERFACE');

  user.isSuspended = !user.isSuspended;
  
  // Create an audit log
  await AuditLog.create({
    userId: user._id,
    adminId,
    action: user.isSuspended ? 'USER_SUSPENDED' : 'USER_UNSUSPENDED',
  });

  await user.save();
  logger.info(`Admin ${adminId} toggled suspension for user ${userId} to ${user.isSuspended}`);

  return user;
};

/**
 * Get Detailed User Info (Profile + Audit Logs + Stats)
 */
const getUserDetails = async (userId, options = {}) => {
  const user = await User.findById(userId).select('-passwordHash -__v');
  if (!user) throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');

  const page = parseInt(options.activityPage, 10) || 1;
  const limit = parseInt(options.activityLimit, 10) || 4;

  // 1. Paginated activity logs
  const activityData = await paginate(AuditLog, { userId: user._id }, {
    page,
    limit,
    sort: { createdAt: -1 },
    populate: { path: 'adminId', select: 'firstName lastName' }
  });

  // 2. Aggregate stats (Total Bookings)
  const totalBookings = await TourBooking.countDocuments({ touristId: user._id });

  return {
    user,
    activityLedger: activityData.results,
    pagination: activityData.pagination,
    stats: {
      totalBookings,
    }
  };
};

module.exports = {
  getPendingGuides,
  approveGuide,
  rejectGuide,
  updateGuideProfile,
  getGuideProfileById,
  assignLandmarksToGuide,
  removeLandmarksFromGuide,
  getAllUsers,
  toggleUserStatus,
  getUserDetails,
};
