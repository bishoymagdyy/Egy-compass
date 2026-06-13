const Notification = require('./notification.model');
const { getIO, getUserSocketId } = require('../../config/socket');
const { sendMail } = require('../../utils/mailer');
const emailTemplates = require('./email.templates');
const notificationTemplates = require('./notification.templates');
const User = require('../auth/auth.model');
const { resolveId } = require('../../utils/resolveId');
const Landmark = require('../landmark/landmark.model');
const Itinerary = require('../itinerary/itinerary.model');

/**
 * CORE LOGIC: Saves type + params to DB (never the rendered text), then pushes to Socket
 * if the user is online — emitting a fully rendered payload for the socket client.
 *
 * Storing type + params (not title/body) means:
 *  - If the user changes their language preference, ALL past notifications automatically
 *    render in the new language on the next fetch — no migration needed.
 *  - If a translation string is corrected, the fix is reflected instantly for all records.
 *
 * @param {string} userId       - Target user's _id
 * @param {string} type         - Notification type key (e.g. 'BOOKING_CREATED')
 * @param {object} params       - Template variables (e.g. { landmark: 'Pyramids', amount: '500' })
 * @param {string} referenceId  - Optional ObjectId of the related document
 * @param {string} referenceType- Optional model name ('TourBooking', 'Itinerary', 'TourGuideProfile')
 * @param {string} locale       - Optional locale override. If omitted, fetched from user's languagePref.
 */
const _dispatch = async (userId, type, params = {}, referenceId = null, referenceType = null, locale = null) => {
  try {
    // 1. Resolve locale for the real-time socket push only (not for storage)
    const resolvedLocale = locale || (await User.findById(userId).select('languagePref').lean())?.languagePref || 'EN';

    // 2. Save only the raw type + params to the database — never the rendered text
    const notification = await Notification.create({
      userId,
      type,
      params,
      referenceId,
      referenceType,
    });

    // 3. Render the localized text for the real-time push payload
    const { title, body } = notificationTemplates.getNotificationContent(type, resolvedLocale, params);

    // 4. Push to socket if user is online (include rendered text in the live event payload)
    const socketId = getUserSocketId(userId);
    if (socketId) {
      const io = getIO();
      io.to(socketId).emit('notification', {
        ...notification.toObject(),
        title,
        body,
      });
    }

    return notification;
  } catch (error) {
    console.error(`[Notification Service] Failed to dispatch ${type} to ${userId}:`, error.message);
  }
};

/**
 * Helper: Safely look up an email and send a transactional email alert.
 */
const _sendTransactionalEmail = async (userId, subject, htmlContent) => {
  try {
    const user = await User.findById(userId).select('email firstName').lean();
    if (!user?.email) return;
    await sendMail({ to: user.email, subject, html: htmlContent });
  } catch (error) {
    console.error(`[Notification Email] Failed sending to ${userId}:`, error.message);
  }
};

// ==========================================
// BUSINESS TRIGGERS
// ==========================================

const notifyBookingCreated = async (booking, landmarkName, locale = 'EN') => {
  await _dispatch(
    booking.touristId,
    'BOOKING_CREATED',
    { landmark: landmarkName, landmarkId: booking.landmarkId },
    booking._id,
    'TourBooking',
    locale
  );
};

const notifyPaymentSuccess = async (transaction, locale = 'EN') => {
  await _dispatch(
    transaction.userId,
    'PAYMENT_SUCCESS',
    { amount: transaction.amount.toString() },
    transaction.referenceId,
    transaction.referenceType,
    locale
  );

  const user = await User.findById(transaction.userId).lean();
  const userLocale = user?.languagePref || 'EN';
  
  if (transaction.referenceType === 'TourBooking') {
    const TourBooking = require('../booking/booking.model');
    const Landmark = require('../landmark/landmark.model');
    const booking = await TourBooking.findById(transaction.referenceId).lean();
    if (booking) {
      const landmark = await Landmark.findById(booking.landmarkId).lean();
      const landmarkName = landmark ? landmark.name : 'Your Tour';
      const { subject, html } = emailTemplates.getBookingConfirmedEmail(userLocale, user.firstName, landmarkName, booking.date, booking.time);
      await _sendTransactionalEmail(transaction.userId, subject, html);
    }
  } else {
    const { subject, html } = emailTemplates.getPaymentSuccessEmail(userLocale, user.firstName, transaction.amount, transaction.referenceType);
    await _sendTransactionalEmail(transaction.userId, subject, html);
  }
};

const notifyGuideApproved = async (guideUserId, locale = 'EN') => {
  await _dispatch(
    guideUserId,
    'GUIDE_APPROVED',
    {},
    guideUserId,
    'TourGuideProfile',
    locale
  );

  const user = await User.findById(guideUserId).lean();
  const userLocale = user?.languagePref || 'EN';
  const { subject, html } = emailTemplates.getGuideApprovedEmail(userLocale, user.firstName);
  await _sendTransactionalEmail(guideUserId, subject, html);
};

const notifyBookingCancelled = async (userId, landmarkName, bookingId, locale = 'EN', landmarkId = null) => {
  if (landmarkId) landmarkId = await resolveId(Landmark, landmarkId);
  await _dispatch(userId, 'BOOKING_CANCELLED', { landmark: landmarkName, landmarkId }, bookingId, 'TourBooking', locale);
};

const notifyGuideAssigned = async (userId, landmarkName, bookingId, locale = 'EN', landmarkId = null) => {
  if (landmarkId) landmarkId = await resolveId(Landmark, landmarkId);
  await _dispatch(userId, 'GUIDE_ASSIGNED', { landmark: landmarkName, landmarkId }, bookingId, 'TourBooking', locale);
};

const notifyNewAssignment = async (guideUserId, landmarkName, bookingId, locale = 'EN', landmarkId = null) => {
  if (landmarkId) landmarkId = await resolveId(Landmark, landmarkId);
  await _dispatch(guideUserId, 'NEW_ASSIGNMENT', { landmark: landmarkName, landmarkId }, bookingId, 'TourBooking', locale);
};

const notifyAssignmentCancelled = async (guideUserId, landmarkName, bookingId, locale = 'EN', landmarkId = null) => {
  if (landmarkId) landmarkId = await resolveId(Landmark, landmarkId);
  await _dispatch(guideUserId, 'ASSIGNMENT_CANCELLED', { landmark: landmarkName, landmarkId }, bookingId, 'TourBooking', locale);
};

const notifyItineraryConfirmed = async (userId, itineraryId, locale = 'EN') => {
  itineraryId = await resolveId(Itinerary, itineraryId);
  await _dispatch(userId, 'ITINERARY_CONFIRMED', {}, itineraryId, 'Itinerary', locale);
};

const notifyItineraryCancelled = async (userId, itineraryId, locale = 'EN') => {
  itineraryId = await resolveId(Itinerary, itineraryId);
  await _dispatch(userId, 'ITINERARY_CANCELLED', {}, itineraryId, 'Itinerary', locale);
};

const notifyGuideRejected = async (guideUserId, locale = 'EN') => {
  await _dispatch(guideUserId, 'GUIDE_REJECTED', {}, guideUserId, 'TourGuideProfile', locale);
};

module.exports = {
  notifyBookingCreated,
  notifyPaymentSuccess,
  notifyGuideApproved,
  notifyBookingCancelled,
  notifyGuideAssigned,
  notifyNewAssignment,
  notifyAssignmentCancelled,
  notifyItineraryConfirmed,
  notifyItineraryCancelled,
  notifyGuideRejected,
  dispatchNotification: _dispatch,
};
