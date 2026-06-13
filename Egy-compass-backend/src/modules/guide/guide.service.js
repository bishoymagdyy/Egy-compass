const mongoose = require('mongoose');
const TourGuideProfile = require('./guide.model');
const User = require('../auth/auth.model');
const AuditLog = require('../admin/audit.model');
const ApiError = require('../../utils/ApiError');
const logger = require('../../config/logger');
const paginate = require('../../utils/paginate');

/**
 * Apply to become a Tour Guide
 */
const applyToBecomeGuide = async (userId, guideData) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');
  }

  if (user.role === 'Guide') {
    throw new ApiError(400, 'You are already a registered Tour Guide', 'ERR_ALREADY_REGISTERED_GUIDE');
  }

  // Idempotency: Check if an application is already in progress
  const existingProfile = await TourGuideProfile.findOne({ userId });
  if (existingProfile) {
    if (existingProfile.licenseStatus === 'Pending') {
      throw new ApiError(400, 'Your application is already pending review', 'ERR_APPLICATION_PENDING');
    }
    if (existingProfile.licenseStatus === 'Approved') {
      throw new ApiError(400, 'You already have an approved Guide profile', 'ERR_ALREADY_APPROVED_GUIDE');
    }
    // If rejected, we might allow them to update and re-submit (re-apply)
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const profileData = {
      ...guideData,
      userId,
      name: `${user.firstName} ${user.lastName}`,
      licenseStatus: 'Pending',
    };

    let profile;
    if (existingProfile && existingProfile.licenseStatus === 'Rejected') {
      // Re-application: Update the existing profile
      Object.assign(existingProfile, profileData, { licenseStatus: 'Pending' });
      profile = await existingProfile.save({ session });
    } else {
      // New application
      [profile] = await TourGuideProfile.create([profileData], { session });
    }

    // Create Audit Log entry atomically
    await AuditLog.create([{
      userId,
      action: 'GUIDE_APPLIED',
      metadata: { profileId: profile._id },
    }], { session });

    await session.commitTransaction();
    logger.info(`Guide application submitted by user: ${userId}`);
    
    return profile;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    logger.error(`Guide application failed for user ${userId}: ${error.message}`);
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Get Guide Profile by User ID
 */
const getGuideProfile = async (userId) => {
  return await TourGuideProfile.findOne({ userId });
};

/**
 * Update Guide Schedule (Working Days, Shifts, Timezone)
 */
const updateGuideSchedule = async (userId, scheduleData) => {
  const profile = await TourGuideProfile.findOne({ userId });
  if (!profile) {
    throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
  }

  // Update schedule fields
  Object.assign(profile, scheduleData);
  await profile.save();

  return profile;
};

/**
 * Update Guide Profile (Bio, Translations)
 */
const updateGuideProfile = async (userId, profileData) => {
  const profile = await TourGuideProfile.findOne({ userId });
  if (!profile) {
    throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
  }

  // Update profile fields
  Object.assign(profile, profileData);
  await profile.save();

  return profile;
};

/**
 * Get Public List of Approved Guides
 */
const getGuides = async (filters) => {
  const { page = 1, limit = 10, search, city, language, maxRate } = filters;
  const query = { licenseStatus: 'Approved', isAvailable: true };
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { bio: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (city) {
    query.availableCities = { $in: [new RegExp(`^${city}$`, 'i')] };
  }
  
  if (language) {
    query.languagesSpoken = { $in: [new RegExp(`^${language}$`, 'i')] };
  }
  
  if (maxRate) {
    query.hourlyRate = { $lte: Number(maxRate) };
  }

  return await paginate(TourGuideProfile, query, {
    page,
    limit,
    sort: { rating: -1 },
    populate: { path: 'userId', select: 'profileImage firstName lastName' },
  });
};

/**
 * Get Public Guide Profile by Slug
 */
const getGuideBySlug = async (slug) => {
  const query = {
    $or: [
      { slug: slug },
      { _id: mongoose.isValidObjectId(slug) ? slug : null }
    ].filter(Boolean),
    licenseStatus: 'Approved',
    isAvailable: true
  };

  const profile = await TourGuideProfile.findOne(query)
    .populate({ path: 'userId', select: 'profileImage firstName lastName' })
    .populate({ 
      path: 'assignedLandmarks', 
      select: 'name heroImageUrl slug location translations' 
    });

  if (!profile) {
    throw new ApiError(404, 'Guide not found', 'ERR_GUIDE_NOT_FOUND');
  }

  return profile;
};

module.exports = {
  applyToBecomeGuide,
  getGuideProfile,
  updateGuideSchedule,
  updateGuideProfile,
  getGuides,
  getGuideBySlug,
};
