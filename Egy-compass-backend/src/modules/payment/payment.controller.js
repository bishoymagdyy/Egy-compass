const catchAsync = require('../../utils/AsyncHandler');
const paymentService = require('./payment.service');
const ApiResponse = require('../../utils/ApiResponse');

/**
 * Handle checkout session creation
 * POST /api/v1/payments/checkout
 * Protected: User only
 */
exports.checkout = catchAsync(async (req, res) => {
  const { referenceId, referenceType, paymentMethod, billingData } = req.body;
  const userId = req.user.userId;

  const result = await paymentService.initiateCheckout(userId, referenceId, referenceType, paymentMethod, billingData);

  res.status(200).json(
    new ApiResponse(200, result, 'Payment session created successfully')
  );
});

/**
 * Handle Payload from Paymob
 * POST /api/v1/payments/webhook
 * Public: Hit by Paymob Servers
 */
exports.paymobWebhook = catchAsync(async (req, res) => {
  // Paymob wraps webhook payloads in an 'obj' property, but our local bypass sends it flat
  const payloadObj = req.body.obj || req.body;
  // Paymob sends HMAC as query parameter `hmac`
  const hmac = req.query.hmac;

  // Crucially, immediately respond to webhook to prevent gateway timeouts/retries
  // Even if processing fails later, we acknowledge receipt.
  res.status(200).send('Webhook Received');

  try {
    // Process async mapping
    await paymentService.processWebhook(payloadObj, hmac);
  } catch (error) {
    console.error('Failed to process Paymob Webhook:', error);
  }
});

/**
 * Dev Only: Simulate Webhook Success
 * POST /api/v1/payments/simulate
 */
exports.simulatePayment = catchAsync(async (req, res) => {
  const { referenceId, referenceType } = req.body;
  const transaction = await require('./payment.model').findOne({ referenceId, referenceType });

  if (transaction) {
    transaction.status = 'Success';
    transaction.paidAt = new Date();
    await transaction.save();
  }

  // Execute Polymorphic behavior
  if (referenceType === 'TourBooking') {
    const TourBooking = require('../booking/booking.model');
    await TourBooking.findByIdAndUpdate(referenceId, { paymentStatus: 'Paid', status: 'Confirmed' });
  } else if (referenceType === 'Itinerary') {
    const Itinerary = require('../itinerary/itinerary.model');
    await Itinerary.findByIdAndUpdate(referenceId, { status: 'Confirmed', isPaid: true });
  }

  res.status(200).json(new ApiResponse(200, { success: true }, 'Simulated Payment Success'));
});
