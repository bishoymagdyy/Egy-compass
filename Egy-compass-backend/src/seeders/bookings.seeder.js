const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const TourBooking = require('../modules/booking/booking.model');
const PaymentTransaction = require('../modules/payment/payment.model');

const seedBookings = async (users, landmarks, guideProfiles) => {
  console.log('Seeding Bookings & Payments...');

  await TourBooking.deleteMany({});
  await PaymentTransaction.deleteMany({});

  const bookingsToCreate = [];
  const paymentsToCreate = [];

  for (let i = 0; i < 100; i++) {
    const tourist = faker.helpers.arrayElement(users.tourists);
    const landmark = faker.helpers.arrayElement(landmarks);
    const guideProfile = faker.helpers.arrayElement(guideProfiles);
    const requestGuide = faker.datatype.boolean();

    // Past or future date
    const isPast = faker.datatype.boolean();
    const date = new Date();
    if (isPast) {
      date.setDate(date.getDate() - faker.number.int({ min: 1, max: 90 }));
    } else {
      date.setDate(date.getDate() + faker.number.int({ min: 1, max: 90 }));
    }

    const groupSize = faker.number.int({ min: 1, max: 5 });
    const ticketTotal = landmark.ticketPrice * groupSize;
    const guideTotal = requestGuide ? (guideProfile.hourlyRate * (landmark.defaultDurationMinutes / 60)) : 0;
    const totalPrice = ticketTotal + guideTotal;

    const statusOptions = isPast ? ['Completed', 'Cancelled'] : ['Pending', 'Confirmed'];
    const status = faker.helpers.arrayElement(statusOptions);
    const paymentStatus = (status === 'Confirmed' || status === 'Completed') ? 'Paid' 
                        : (status === 'Cancelled' ? faker.helpers.arrayElement(['Refunded', 'Pending']) : 'Pending');

    // Randomize purchase date (createdAt) between 6 months ago and today
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - faker.number.int({ min: 1, max: 180 }));

    const booking = new TourBooking({
      _id: new mongoose.Types.ObjectId(),
      landmarkId: landmark._id,
      touristId: tourist._id,
      guideId: requestGuide ? guideProfile._id : null,
      date,
      time: faker.helpers.arrayElement(['09:00', '11:00', '14:00', '16:00']),
      groupSize,
      requestGuide,
      specialRequests: faker.datatype.boolean() ? faker.lorem.sentence() : '',
      status,
      paymentStatus,
      totalPrice,
      priceSnapshot: {
        ticketPrice: landmark.ticketPrice,
        guideRate: requestGuide ? guideProfile.hourlyRate : 0,
      },
      durationMinutes: landmark.defaultDurationMinutes || 120,
      cancelledAt: status === 'Cancelled' ? new Date(createdAt.getTime() + 86400000) : null,
      cancelReason: status === 'Cancelled' ? 'Change of plans' : null,
      createdAt,
      updatedAt: createdAt,
    });

    bookingsToCreate.push(booking);

    if (paymentStatus === 'Paid' || paymentStatus === 'Refunded') {
      const payment = new PaymentTransaction({
        referenceId: booking._id,
        referenceType: 'TourBooking',
        userId: tourist._id,
        amount: totalPrice,
        currency: 'EGP',
        status: paymentStatus === 'Paid' ? 'Success' : 'Refunded',
        provider: 'Manual',
        providerOrderId: `ord_${faker.string.alphanumeric(10)}`,
        transactionId: `txn_${faker.string.alphanumeric(10)}`,
        paymentType: faker.helpers.arrayElement(['card', 'wallet']),
        paidAt: createdAt, // Paid on the same day it was purchased
        refundedAt: paymentStatus === 'Refunded' ? new Date(createdAt.getTime() + 86400000) : null,
        createdAt,
        updatedAt: createdAt,
      });
      paymentsToCreate.push(payment);
    }
  }

  const insertedBookings = await TourBooking.insertMany(bookingsToCreate);
  const insertedPayments = await PaymentTransaction.insertMany(paymentsToCreate);

  console.log(`✅ Seeded ${insertedBookings.length} Bookings and ${insertedPayments.length} Payments`);
  
  return insertedBookings;
};

module.exports = seedBookings;
