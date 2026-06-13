const mongoose = require('mongoose');
const TourBooking = require('./booking.model');
const Landmark = require('../landmark/landmark.model');
const TourGuideProfile = require('../guide/guide.model');
const ApiError = require('../../utils/ApiError');
const paginate = require('../../utils/paginate');
const notificationService = require('../notification/notification.service');
const { resolveId } = require('../../utils/resolveId');

/**
 * Valid Status Transitions Matrix
 */
const ALLOWED_TRANSITIONS = {
  'Pending': ['Confirmed', 'Cancelled'],
  'Confirmed': ['Completed', 'Cancelled'],
  'Cancelled': [], // Terminal
  'Completed': [], // Terminal
};

/**
 * Create a new booking (Tourist Only)
 * Uses a Transaction for atomicity
 */
/**
 * Helper: Convert "HH:MM" string to minutes from midnight
 */
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Create a new booking (Tourist Only)
 * Hardened with Inventory Guards & Atomic Transactions
 * @param {string} touristId - User ID
 * @param {object} data - Booking data
 * @param {string} locale - User's language preference (EN/AR/FR)
 * @param {object} externalSession - Optional mongoose session for transactions
 */
const createBooking = async (touristId, data, locale = 'EN', externalSession = null) => {
  let { landmarkId, date, groupSize, time, guideId, specialRequests } = data;

  // Resolve slug -> ObjectId
  landmarkId = await resolveId(Landmark, landmarkId);

  // 1. ADVANCE WINDOW CHECK (Fast Reject)
  const landmarkBase = await Landmark.findById(landmarkId).select('minAdvanceDays maxAdvanceDays isActive');
  if (!landmarkBase || !landmarkBase.isActive) throw new ApiError(404, 'Landmark not found or inactive', 'ERR_LANDMARK_NOT_FOUND_OR_INACTIVE');

  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const bookingDate = new Date(Date.UTC(new Date(date).getUTCFullYear(), new Date(date).getUTCMonth(), new Date(date).getUTCDate()));

  const diffDays = Math.ceil((bookingDate - todayUtc) / (1000 * 60 * 60 * 24));
  if (diffDays < landmarkBase.minAdvanceDays) throw new ApiError(400, `Must book at least ${landmarkBase.minAdvanceDays} days in advance`, 'ERR_MIN_ADVANCE_DAYS', { days: landmarkBase.minAdvanceDays });
  if (diffDays > landmarkBase.maxAdvanceDays) throw new ApiError(400, `Cannot book more than ${landmarkBase.maxAdvanceDays} days in advance`, 'ERR_MAX_ADVANCE_DAYS', { days: landmarkBase.maxAdvanceDays });

  const session = externalSession || await mongoose.startSession();
  if (!externalSession) session.startTransaction();

  try {
    // 2. INTENT LOCK (Forces Write Conflict for Optimistic Concurrency)
    const landmark = await Landmark.findByIdAndUpdate(
      landmarkId,
      { $inc: { bookingVersion: 1 } },
      {
        session,
        new: true,
        lean: true,
        select: 'dailyCapacity closedDates capacityOverrides ticketPrice defaultDurationMinutes'
      }
    );

    if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');

    // 3. CLOSED DATE CHECK (Free - Array lookup)
    const dateKey = bookingDate.toISOString();
    const isClosed = (landmark.closedDates ?? []).some(d => new Date(d).toISOString() === dateKey);
    if (isClosed) throw new ApiError(400, 'The landmark is closed on the selected date', 'ERR_THE_LANDMARK_IS_CLOSED_ON_THE_SELECTED_DATE');

    // 4. CAPACITY AGGREGATE (Now safe - we hold the version lock)
    const load = await TourBooking.aggregate([
      {
        $match: {
          landmarkId: new mongoose.Types.ObjectId(landmarkId),
          date: bookingDate,
          status: { $in: ['Pending', 'Confirmed'] }
        }
      },
      { $group: { _id: null, total: { $sum: '$groupSize' } } }
    ]).session(session); // CRITICAL: Aggregate MUST use the transaction session

    const currentBooked = load[0]?.total || 0;
    const override = (landmark.capacityOverrides ?? []).find(o => new Date(o.date).toISOString() === dateKey);
    const capacity = override ? override.capacity : landmark.dailyCapacity;

    if (currentBooked + groupSize > capacity) {
      throw new ApiError(409, `Capacity exceeded. Only ${Math.max(0, capacity - currentBooked)} spots remaining.`, 'ERR_CAPACITY_EXCEEDED', { remaining: Math.max(0, capacity - currentBooked) });
    }

    // 5. SECURE GUIDE VALIDATION
    let guideRate = 0;
    if (guideId) {
      const guide = await TourGuideProfile.findById(guideId).session(session).lean();
      if (!guide || !guide.isAvailable) throw new ApiError(400, 'Selected guide is not available', 'ERR_SELECTED_GUIDE_IS_NOT_AVAILABLE');

      // Authorization Check
      const isAuthorized = (guide.assignedLandmarks ?? []).some(id => id.toString() === landmarkId);
      if (!isAuthorized) throw new ApiError(400, 'Selected guide is not authorized for this landmark', 'ERR_SELECTED_GUIDE_IS_NOT_AUTHORIZED_FOR_THIS_LANDMARK');

      // Schedule Check
      if (!(guide.workDays ?? []).includes(bookingDate.getUTCDay())) {
        throw new ApiError(400, 'Guide does not work on this day', 'ERR_GUIDE_DOES_NOT_WORK_ON_THIS_DAY');
      }

      if (!guide.shiftStart || !guide.shiftEnd) {
        throw new ApiError(400, 'Guide does not have shift hours configured', 'ERR_GUIDE_DOES_NOT_HAVE_SHIFT_HOURS_CONFIGURED');
      }

      const bookingStart = timeToMinutes(time);
      const duration = landmark.defaultDurationMinutes || 120;
      const bookingEnd = bookingStart + duration;

      if (bookingStart < timeToMinutes(guide.shiftStart) || bookingEnd > timeToMinutes(guide.shiftEnd)) {
        throw new ApiError(400, 'Time is outside guide shift hours', 'ERR_TIME_IS_OUTSIDE_GUIDE_SHIFT_HOURS');
      }

      guideRate = (guide.hourlyRate || 0) * (duration / 60); // Dynamic rate based on duration
    }

    // 6. PERSISTENCE
    const ticketPrice = landmark.ticketPrice || 0;
    const totalPrice = (ticketPrice * groupSize) + guideRate;

    const [booking] = await TourBooking.create([{
      landmarkId,
      touristId,
      guideId: guideId || null,
      date: bookingDate,
      time,
      groupSize,
      specialRequests,
      totalPrice,
      priceSnapshot: { ticketPrice, guideRate },
      status: 'Pending',
      paymentStatus: 'Pending',
    }], { session });

    if (!externalSession) await session.commitTransaction();

    // Async Fire & Forget Notifications
    if (!externalSession) {
      notificationService.notifyBookingCreated(booking, landmark.name, locale).catch(console.error);
    }

    return booking;
  } catch (err) {
    if (!externalSession) await session.abortTransaction();

    // Catch MongoDB WriteConflict (112) or Transient Errors
    if (err.code === 112 || err.errorLabels?.includes('TransientTransactionError')) {
      throw new ApiError(409, 'Booking conflict — another user is booking this site. Please try again.', 'ERR_BOOKING_CONFLICT_ANOTHER_USER_IS_BOOKING_THIS_SITE_PLEASE_TRY_AGAIN');
    }
    throw err;
  } finally {
    if (!externalSession) session.endSession();
  }
};

const User = require('../auth/auth.model');
const { localize } = require('../../utils/localize');

/**
 * Get bookings with RBAC filters
 */
const getBookings = async (filters, user) => {
  const { status, search, startDate, endDate, page = 1, limit = 10 } = filters;
  const query = {};

  // Apply Role-Based Access Control
  if (user.role === 'Admin') {
    // Admins see everything
  } else if (user.role === 'Guide') {
    const profile = await TourGuideProfile.findOne({ userId: user.userId });
    if (!profile) throw new ApiError(404, 'Guide profile not found', 'ERR_GUIDE_PROFILE_NOT_FOUND');
    query.guideId = profile._id;
  } else {
    query.touristId = user.userId;
  }

  // 1. Status Filter
  if (status) query.status = status;

  // 2. Date Range Filter
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  // 3. Global Search (ID, Customer Name, Landmark Name)
  if (search) {
    const searchConditions = [];

    // Search by Booking ID (Partially matching the hex string)
    if (search.length >= 4) {
      // If it looks like a full ObjectId or a suffix
      if (mongoose.Types.ObjectId.isValid(search)) {
        searchConditions.push({ _id: new mongoose.Types.ObjectId(search) });
      } else {
        // Simple regex search on the ID string is not possible directly in Mongo 
        // without $expr or $toString, which can be slow. 
        // For now, we only support full valid IDs or continue to name search.
      }
    }

    // Search by User Name (firstName or lastName)
    const matchingUserIds = await User.find({
      $or: [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } }
      ]
    }).select('_id').lean();

    if (matchingUserIds.length > 0) {
      searchConditions.push({ touristId: { $in: matchingUserIds.map(u => u._id) } });
    }

    // Search by Landmark Name
    const matchingLandmarkIds = await Landmark.find({
      name: { $regex: search, $options: 'i' }
    }).select('_id').lean();

    if (matchingLandmarkIds.length > 0) {
      searchConditions.push({ landmarkId: { $in: matchingLandmarkIds.map(l => l._id) } });
    }

    if (searchConditions.length > 0) {
      query.$or = searchConditions;
    } else {
      // If a search was provided but no users/landmarks match, and it's not a valid ID, 
      // we must force an empty result unless we want to ignore the search.
      // E.g., searching for "asdf" should return nothing if no names match.
      if (!mongoose.Types.ObjectId.isValid(search)) {
        query._id = new mongoose.Types.ObjectId(); // Guaranteed to return nothing
      }
    }
  }

  return await paginate(TourBooking, query, {
    page,
    limit,
    populate: [
      { path: 'landmarkId', select: 'name location heroImageUrl translations' },
      { path: 'touristId', select: 'firstName lastName email name' }
    ],
    sort: { createdAt: -1 } // Newest first
  });
};

/**
 * Get detailed booking (RBAC Protected)
 */
const getBookingById = async (id, user) => {
  const booking = await TourBooking.findById(id)
    .populate('landmarkId', 'name location city heroImageUrl')
    .populate('touristId', 'name email')
    .populate('guideId', 'name avatar rating hourlyRate');

  if (!booking) throw new ApiError(404, 'Booking not found', 'ERR_BOOKING_NOT_FOUND');

  // Security Check: Is this person allowed to see this?
  const isAdmin = user.role === 'Admin';
  const isOwner = booking.touristId._id.toString() === user.userId;

  let isAssignedGuide = false;
  if (user.role === 'Guide') {
    const profile = await TourGuideProfile.findOne({ userId: user.userId });
    isAssignedGuide = booking.guideId?._id?.toString() === profile?._id?.toString();
  }

  if (!isAdmin && !isOwner && !isAssignedGuide) {
    throw new ApiError(403, 'Access denied. You do not have permission to view this booking.', 'ERR_ACCESS_DENIED_YOU_DO_NOT_HAVE_PERMISSION_TO_VIEW_THIS_BOOKING');
  }

  return booking;
};

/**
 * Assign a Guide (Admin Only)
 * Ported Schedule Guards from createBooking
 * @param {string} id - Booking ID
 * @param {string} guideProfileId - Guide Profile ID
 * @param {string} locale - Admin's language preference for notifications
 */
const assignGuide = async (id, guideProfileId, locale = 'EN') => {
  guideProfileId = await resolveId(TourGuideProfile, guideProfileId);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await TourBooking.findById(id).populate('landmarkId').session(session);
    if (!booking) throw new ApiError(404, 'Booking not found', 'ERR_BOOKING_NOT_FOUND');

    // Handle Unassign (Remove Guide)
    if (!guideProfileId) {
      if (booking.guideId) {
        // Deduct the guide rate from the total price
        booking.totalPrice -= (booking.priceSnapshot.guideRate || 0);
        booking.priceSnapshot.guideRate = 0;
        booking.guideId = null;

        // We might want to switch status back to Pending if they haven't paid or it wasn't confirmed otherwise, 
        // but for now, just removing the guide is sufficient.
        await booking.save({ session });
      }
      await session.commitTransaction();
      return booking;
    }

    // 1. Verify Guide Profile exists & availability
    const guide = await TourGuideProfile.findById(guideProfileId).session(session).lean();
    if (!guide || !guide.isAvailable) throw new ApiError(404, 'Guide profile not found or unavailable', 'ERR_GUIDE_PROFILE_NOT_FOUND_OR_UNAVAILABLE');

    // 2. Schedule Guards (Ported from createBooking)
    const isAuthorized = (guide.assignedLandmarks ?? []).some(lId => lId.toString() === booking.landmarkId._id.toString());
    if (!isAuthorized) throw new ApiError(400, 'Guide is not authorized for this landmark', 'ERR_GUIDE_IS_NOT_AUTHORIZED_FOR_THIS_LANDMARK');

    if (!guide.workDays.includes(new Date(booking.date).getUTCDay())) {
      throw new ApiError(400, 'Guide does not work on the booking day', 'ERR_GUIDE_DOES_NOT_WORK_ON_THE_BOOKING_DAY');
    }

    const bookingStart = timeToMinutes(booking.time);
    const duration = booking.landmarkId.defaultDurationMinutes || 120;
    const bookingEnd = bookingStart + duration;

    if (bookingStart < timeToMinutes(guide.shiftStart) || bookingEnd > timeToMinutes(guide.shiftEnd)) {
      throw new ApiError(400, 'Booking time falls outside the guide shift hours', 'ERR_BOOKING_TIME_FALLS_OUTSIDE_THE_GUIDE_SHIFT_HOURS');
    }

    // 3. Double-booking guard — prevent assigning the same guide to overlapping bookings
    const conflict = await TourBooking.findOne({
      guideId: guideProfileId,
      date: booking.date,
      _id: { $ne: booking._id }, // exclude the current booking
      status: { $in: ['Pending', 'Confirmed'] },
    }).session(session).lean();

    if (conflict) {
      throw new ApiError(409, 'Guide is already assigned to another booking on this date', 'GUIDE_DOUBLE_BOOKED');
    }

    // 3. Update & Recalculate Guide Rate if necessary
    const newGuideRate = guide.hourlyRate * (duration / 60);
    const priceDiff = newGuideRate - (booking.priceSnapshot.guideRate || 0);

    booking.guideId = guideProfileId;
    booking.priceSnapshot.guideRate = newGuideRate;
    booking.totalPrice += priceDiff;
    booking.status = 'Confirmed';

    await booking.save({ session });
    await session.commitTransaction();

    // Async Fire & Forget Notifications
    // Get tourist's language preference
    const tourist = await User.findById(booking.touristId).select('languagePref');
    const touristLocale = tourist?.languagePref || 'EN';
    const adminLocale = locale;

    notificationService.notifyGuideAssigned(booking.touristId, booking.landmarkId.name, booking._id, touristLocale).catch(console.error);
    notificationService.notifyNewAssignment(guide.userId, booking.landmarkId.name, booking._id, adminLocale).catch(console.error);

    return booking;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Cancel a booking (Tourist or Admin)
 * @param {string} id - Booking ID
 * @param {object} user - User object from JWT (has userId, role, languagePref)
 * @param {string} reason - Cancel reason
 * @param {string} locale - User's language preference
 * @param {object} externalSession - Optional mongoose session
 */
const cancelBooking = async (id, user, reason, locale = 'EN', externalSession = null) => {
  const session = externalSession || await mongoose.startSession();
  if (!externalSession) session.startTransaction();

  try {
    const booking = await TourBooking.findById(id).session(session);
    if (!booking) throw new ApiError(404, 'Booking not found', 'ERR_BOOKING_NOT_FOUND');

    // Authorization Check
    const isOwner = booking.touristId.toString() === user.userId;
    const isAdmin = user.role === 'Admin';

    if (!isOwner && !isAdmin) {
      throw new ApiError(403, 'Only the owner or an Admin can cancel this booking', 'ERR_ONLY_THE_OWNER_OR_AN_ADMIN_CAN_CANCEL_THIS_BOOKING');
    }

    if (booking.status === 'Completed' || booking.status === 'Cancelled') {
      throw new ApiError(400, `Cannot cancel booking in ${booking.status} status`, 'ERR_CANNOT_CANCEL_STATUS', { status: booking.status });
    }

    booking.status = 'Cancelled';
    booking.cancelReason = reason;
    booking.cancelledAt = new Date();

    await booking.save({ session });
    if (!externalSession) await session.commitTransaction();

    // Async Fire & Forget Notifications
    if (!externalSession) {
      const landmarkDoc = await Landmark.findById(booking.landmarkId).select('name').lean();
      const tourist = await User.findById(booking.touristId).select('languagePref');
      const touristLocale = tourist?.languagePref || 'EN';
      notificationService.notifyBookingCancelled(booking.touristId, landmarkDoc ? landmarkDoc.name : 'your destination', booking._id, touristLocale).catch(console.error);
    }

    return booking;
  } catch (err) {
    if (!externalSession) await session.abortTransaction();
    throw err;
  } finally {
    if (!externalSession) session.endSession();
  }
};

/**
 * Universal Status Update (Admin/Guide Only)
 */
const updateStatus = async (id, newStatus, user) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await TourBooking.findById(id).session(session);
    if (!booking) throw new ApiError(404, 'Booking not found', 'ERR_BOOKING_NOT_FOUND');

    // Verify transition is allowed by matrix
    const allowed = ALLOWED_TRANSITIONS[booking.status];
    if (!allowed || !allowed.includes(newStatus)) {
      throw new ApiError(400, `Invalid status transition from ${booking.status} to ${newStatus}`, 'ERR_INVALID_STATUS_TRANSITION', { from: booking.status, to: newStatus });
    }

    // Verify Authorization (Specifically for Guides)
    if (user.role === 'Guide') {
      const profile = await TourGuideProfile.findOne({ userId: user.userId }).session(session);
      if (booking.guideId?.toString() !== profile?._id?.toString()) {
        throw new ApiError(403, 'Guides can only update status for their assigned bookings', 'ERR_GUIDES_CAN_ONLY_UPDATE_STATUS_FOR_THEIR_ASSIGNED_BOOKINGS');
      }
    }

    // Handle Completion Earnings Sync
    if (newStatus === 'Completed' && booking.guideId) {
      const earnings = booking.priceSnapshot?.guideRate || 0;
      if (earnings > 0) {
        await TourGuideProfile.findByIdAndUpdate(
          booking.guideId,
          { $inc: { totalEarnings: earnings } },
          { session }
        );
      }
    }

    booking.status = newStatus;
    await booking.save({ session });

    await session.commitTransaction();
    return booking;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  assignGuide,
  cancelBooking,
  updateStatus,
};
