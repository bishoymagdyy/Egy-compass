const PaymentTransaction = require('./payment.model');
const TourBooking = require('../booking/booking.model');
const Itinerary = require('../itinerary/itinerary.model');
const PaymentFactory = require('./payment.factory');
const ApiError = require('../../utils/ApiError');
const mongoose = require('mongoose');
const notificationService = require('../notification/notification.service');

/**
 * Initiates a checkout process for a given booking or itinerary using the selected payment method.
 */
exports.initiateCheckout = async (userId, referenceId, referenceType, paymentMethod, billingData) => {
  let targetDocument;
  let targetAmount = 0;
  let prefix = '';

  // 1. Validate Target based on Type
  if (referenceType === 'TourBooking') {
    prefix = 'BOOK';
    targetDocument = await TourBooking.findById(referenceId);
    if (!targetDocument) throw new ApiError(404, 'Booking not found', 'ERR_BOOKING_NOT_FOUND');
    if (targetDocument.touristId.toString() !== userId.toString()) {
      throw new ApiError(403, 'You do not have permission to pay for this booking', 'ERR_UNAUTHORIZED');
    }
    if (targetDocument.paymentStatus === 'Paid') {
      throw new ApiError(400, 'This booking has already been paid for', 'ERR_BOOKING_ALREADY_PAID');
    }
    targetAmount = targetDocument.totalPrice;

  } else if (referenceType === 'Itinerary') {
    prefix = 'ITIN';
    targetDocument = await Itinerary.findById(referenceId);
    if (!targetDocument) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
    if (targetDocument.createdBy.toString() !== userId.toString()) {
      throw new ApiError(403, 'You do not have permission to pay for this itinerary', 'ERR_UNAUTHORIZED');
    }
    // We only pay for fully built 'Draft' itineraries to make them 'Confirmed'
    if (targetDocument.status !== 'Draft') {
        throw new ApiError(400, `Cannot checkout an itinerary that is currently marked as ${targetDocument.status}`, 'ERR_INVALID_ITINERARY_STATUS', { status: targetDocument.status });
    }
    targetAmount = targetDocument.totalEstimatedPrice;
  }

  // 2. Handle Free Checkouts (0 EGP)
  if (targetAmount <= 0) {
    const transaction = await PaymentTransaction.findOneAndUpdate(
      { referenceId: targetDocument._id, referenceType },
      {
        userId,
        amount: 0,
        currency: 'EGP',
        status: 'Success',
        provider: 'Free',
        providerOrderId: `FREE_${Date.now()}`,
        paymentType: 'Free',
        paidAt: new Date()
      },
      { upsert: true, new: true }
    );

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      if (referenceType === 'TourBooking') {
        const booking = await TourBooking.findById(targetDocument._id).session(session);
        if (booking) {
          booking.paymentStatus = 'Paid';
          if (booking.status === 'Pending') booking.status = 'Confirmed';
          await booking.save({ session });
        }
      } else if (referenceType === 'Itinerary') {
        const itinerary = await Itinerary.findById(targetDocument._id).session(session);
        if (itinerary) {
          itinerary.status = 'Confirmed';
          const TourGuideProfile = require('../guide/guide.model');
          const Landmark = require('../landmark/landmark.model');
          for (const item of itinerary.items) {
             let guideRate = 0; let ticketPrice = 0;
             if (item.guideId) {
                const guide = await TourGuideProfile.findById(item.guideId).session(session).lean();
                if (guide) guideRate = (guide.hourlyRate || 0) * ((item.durationMinutes || 120) / 60);
             }
             const landmark = await Landmark.findById(item.landmarkId).session(session).lean();
             if (landmark) ticketPrice = landmark.ticketPrice || 0;

             const subBooking = new TourBooking({
               landmarkId: item.landmarkId,
               touristId: userId,
               guideId: item.guideId || null, 
               date: item.date || new Date(),
               time: item.time || "10:00",
               groupSize: 1, 
               totalPrice: item.estimatedPrice || (ticketPrice + guideRate),
               priceSnapshot: { ticketPrice, guideRate },
               status: 'Confirmed',
               paymentStatus: 'Paid'
             });
             await subBooking.save({ session });
             item.bookingId = subBooking._id;
          }
          await itinerary.save({ session });
        }
      }
      await session.commitTransaction();
      
      const User = require('../auth/auth.model');
      const user = await User.findById(userId).select('languagePref');
      notificationService.notifyPaymentSuccess(transaction, user?.languagePref || 'EN').catch(console.error);
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }

    return {
      iframeUrl: null,
      redirectUrl: `${process.env.FRONTEND_URL}/checkout/callback?success=true&order=${transaction.providerOrderId}`,
      paymentToken: 'free_token'
    };
  }

  // 3. Initialize Strategy Provider
  const provider = PaymentFactory.getProvider('Paymob');

  // 4. Request Session (passing a decorated bookingId representing our ref + prefix)
  const sessionResult = await provider.createPaymentSession({
    bookingId: `${prefix}_${targetDocument._id.toString()}`,
    amount: targetAmount * 100, // Pass as Piasters (cents) to Paymob
    currency: 'EGP',
    paymentMethod,
    billingData
  });

  // 5. Save/Update Payment Transaction 
  await PaymentTransaction.findOneAndUpdate(
    { referenceId: targetDocument._id, referenceType },
    {
      userId,
      amount: targetAmount,
      currency: 'EGP',
      status: 'Pending',
      provider: 'Paymob',
      providerOrderId: sessionResult.providerOrderId,
      paymentType: paymentMethod
    },
    { upsert: true, new: true }
  );

  return {
    iframeUrl: sessionResult.iframeUrl,
    redirectUrl: sessionResult.redirectUrl,
    paymentToken: sessionResult.paymentToken
  };
};

/**
 * Processes the webhook from Paymob.
 * Automatically delegates to appropriate entity (TourBooking vs Itinerary).
 */
exports.processWebhook = async (reqBody, hmac) => {
  const provider = PaymentFactory.getProvider('Paymob');

  // 1. Verify HMAC
  const isValid = provider.verifyWebhook(reqBody, hmac);
  if (!isValid) throw new ApiError(401, 'Invalid HMAC Signature', 'ERR_INVALID_SIGNATURE');

  // 2. Parse Event safely
  const event = provider.parseWebhookEvent(reqBody);
  if (!event.providerOrderId) return; // ignore invalid payloads

  // 3. Find Transaction logically
  const transaction = await PaymentTransaction.findOne({ providerOrderId: event.providerOrderId });
  if (!transaction) return; // No mapping in our DB

  if (transaction.status === 'Success') return transaction; // Idempotency check

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 4. Update Transaction Status
    transaction.status = event.status;
    transaction.transactionId = event.transactionId;
    if (event.status === 'Success') transaction.paidAt = new Date();
    else if (event.status === 'Refunded') transaction.refundedAt = new Date();
    await transaction.save({ session });

    // 5. Polymorphic Execution logic based on what was paid
    if (transaction.referenceType === 'TourBooking') {
      const booking = await TourBooking.findById(transaction.referenceId).session(session);
      if (booking) {
        if (event.status === 'Success') {
          booking.paymentStatus = 'Paid';
          if (booking.status === 'Pending') booking.status = 'Confirmed';
        } else if (event.status === 'Failed' && booking.paymentStatus !== 'Paid') {
          booking.paymentStatus = 'Pending';
        }
        await booking.save({ session });
      }

    } else if (transaction.referenceType === 'Itinerary') {
       const itinerary = await Itinerary.findById(transaction.referenceId).session(session);
       if (itinerary) {
          if (event.status === 'Success') {
             itinerary.status = 'Confirmed';
             // Automatically generate individual TourBookings for the Itinerary items
             const TourGuideProfile = require('../guide/guide.model');
             const Landmark = require('../landmark/landmark.model');

             for (const item of itinerary.items) {
                let guideRate = 0;
                let ticketPrice = 0;

                // Accurately split the priceSnapshot for Admin accounting
                if (item.guideId) {
                    const guide = await TourGuideProfile.findById(item.guideId).session(session).lean();
                    const duration = item.durationMinutes || 120;
                    if (guide) guideRate = (guide.hourlyRate || 0) * (duration / 60);
                }
                const landmark = await Landmark.findById(item.landmarkId).session(session).lean();
                if (landmark) ticketPrice = landmark.ticketPrice || 0;

                const subBooking = new TourBooking({
                  landmarkId: item.landmarkId,
                  touristId: transaction.userId,
                  guideId: item.guideId || null, 
                  date: item.date || new Date(),
                  time: item.time || "10:00",
                  groupSize: 1, 
                  totalPrice: item.estimatedPrice || (ticketPrice + guideRate),
                  priceSnapshot: { ticketPrice, guideRate },
                  status: 'Confirmed',
                  paymentStatus: 'Paid'
                });
                await subBooking.save({ session });
                item.bookingId = subBooking._id; // link back to the parent item
             }
          }
          await itinerary.save({ session });
       }
    }

    await session.commitTransaction();

    // Async web-hooks notification if paid successfully
    if (event.status === 'Success') {
      const User = require('../auth/auth.model');
      const user = await User.findById(transaction.userId).select('languagePref');
      const locale = user?.languagePref || 'EN';
      notificationService.notifyPaymentSuccess(transaction, locale).catch(console.error);
    }

    return transaction;
  } catch (error) {
    await session.abortTransaction();
    console.error('Webhook atomic update failed:', error.message);
    throw error;
  } finally {
    session.endSession();
  }
};
