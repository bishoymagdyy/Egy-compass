const mongoose = require('mongoose');
const Itinerary = require('../itinerary.model');
const ApiError = require('../../../utils/ApiError');
const bookingEngine = require('../../booking/booking.service');
const { getPackageDiscount } = require('./utils');

const bookItinerary = async (itineraryId, touristId, groupSize = 1) => {
  // SLUG RESOLUTION INJECTED
  if (itineraryId && !require('mongoose').Types.ObjectId.isValid(itineraryId)) {
    const __doc = await require('mongoose').model('Itinerary').findOne({ slug: itineraryId }).select('_id');
    if (!__doc) throw new (require('../../../utils/ApiError'))(404, 'Itinerary not found');
    itineraryId = __doc._id.toString();
  }

  const itinerary = await Itinerary.findById(itineraryId);
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdBy.toString() !== touristId.toString()) throw new ApiError(403, 'Not authorized', 'ERR_NOT_AUTHORIZED');
  if (itinerary.status !== 'Draft') throw new ApiError(400, 'Only Draft itineraries can be booked', 'ERR_ONLY_DRAFT_ITINERARIES_CAN_BE_BOOKED');

  if (!itinerary.items || itinerary.items.length === 0) {
    throw new ApiError(400, 'Cannot book an empty itinerary', 'ERR_CANNOT_BOOK_AN_EMPTY_ITINERARY');
  }

  // Ensure items are sorted by visitOrder before booking to apply correct progressive discount
  itinerary.items.sort((a, b) => a.visitOrder - b.visitOrder);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let actualTotalPrice = 0;
    const discountRatio = getPackageDiscount(itinerary.items.length);

    for (const [index, item] of itinerary.items.entries()) {
      if (!item.date || !item.time) {
        throw new ApiError(400, `Stop ${index + 1} is missing a required date or time. Please finalize dates before booking.`, 'ERR_STOP_MISSING_DATE_TIME', { stopIndex: index + 1 });
      }

      const bookingData = {
        landmarkId: item.landmarkId,
        date: item.date,
        time: item.time,
        groupSize: groupSize,
        guideId: item.guideId || null,
        specialRequests: item.specialRequests || `Part of Itinerary: ${itinerary.title}`,
      };

      try {
        const newBooking = await bookingEngine.createBooking(touristId.toString(), bookingData, 'EN', session);
        
        // At the time of booking, apply the package-wide discount manually
        const originalPrice = newBooking.totalPrice;
        const discountedPrice = originalPrice * (1 - discountRatio);

        // Adjust the individual booking price within the same transaction
        newBooking.totalPrice = discountedPrice;
        newBooking.priceSnapshot.bundleDiscountApplied = discountRatio;
        await newBooking.save({ session });

        item.bookingId = newBooking._id;
        item.estimatedPrice = discountedPrice;
        actualTotalPrice += discountedPrice;

      } catch (err) {
        // Make the error readable for the tourist
        let readableError = err.message;
        if (err.message.includes('No document found')) {
          readableError = 'Internal transaction error occurred.';
        }
        throw new ApiError(400, `Failed to book Stop ${index + 1} (${item.landmarkId?.name || 'Landmark'}): ${readableError}`, 'ERR_FAILED_TO_BOOK_STOP', { stopIndex: index + 1, landmarkName: item.landmarkId?.name || 'Landmark', error: readableError });
      }
    }

    itinerary.status = 'Confirmed';
    itinerary.totalEstimatedPrice = actualTotalPrice;

    await itinerary.save({ session });
    await session.commitTransaction();

    // Async Fire & Forget Notifications for the whole itinerary
    try {
      const notificationService = require('../../notification/notification.service');
      const User = require('../../auth/auth.model');
      const tourist = await User.findById(touristId).select('languagePref');
      const locale = tourist?.languagePref || 'EN';
      
      // Fire a single notification for the entire itinerary
      notificationService.notifyBookingCreated({ _id: itinerary._id }, itinerary.title || 'Your Itinerary', locale).catch(console.error);
    } catch (notifErr) {
      console.error('Failed to send itinerary booking notification', notifErr);
    }

    return itinerary;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

const cancelItinerary = async (itineraryId, touristId) => {
  // SLUG RESOLUTION INJECTED
  if (itineraryId && !require('mongoose').Types.ObjectId.isValid(itineraryId)) {
    const __doc = await require('mongoose').model('Itinerary').findOne({ slug: itineraryId }).select('_id');
    if (!__doc) throw new (require('../../../utils/ApiError'))(404, 'Itinerary not found');
    itineraryId = __doc._id.toString();
  }

  const itinerary = await Itinerary.findById(itineraryId);
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdBy.toString() !== touristId.toString()) throw new ApiError(403, 'Not authorized', 'ERR_NOT_AUTHORIZED');
  if (itinerary.status !== 'Confirmed') throw new ApiError(400, 'Only Confirmed itineraries can be cancelled', 'ERR_ONLY_CONFIRMED_ITINERARIES_CAN_BE_CANCELLED');

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userRoleMock = { userId: touristId.toString(), role: 'Tourist' };

    for (const item of itinerary.items) {
      if (item.bookingId) {
        await bookingEngine.cancelBooking(item.bookingId, userRoleMock, 'Itinerary cancelled', session);
      }
    }

    itinerary.status = 'Cancelled';
    await itinerary.save({ session });

    await session.commitTransaction();
    return itinerary;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

module.exports = {
  bookItinerary,
  cancelItinerary
};
