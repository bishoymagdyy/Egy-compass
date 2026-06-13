const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const Notification = require('../modules/notification/notification.model');

const seedNotifications = async (users, bookings) => {
  console.log('Seeding Notifications...');

  await Notification.deleteMany({});

  const notificationsToCreate = [];

  for (const booking of bookings) {
    if (booking.status === 'Confirmed' || booking.status === 'Completed') {
      notificationsToCreate.push({
        userId: booking.touristId,
        type: 'BOOKING_CREATED',
        params: {
          landmarkName: 'a landmark', // In reality, we'd lookup the name, but this is fine for seed
          bookingId: booking._id.toString().slice(-6),
        },
        referenceId: booking._id,
        referenceType: 'TourBooking',
        isRead: faker.datatype.boolean(),
        createdAt: booking.createdAt,
      });

      if (booking.paymentStatus === 'Paid') {
        notificationsToCreate.push({
          userId: booking.touristId,
          type: 'PAYMENT_SUCCESS',
          params: {
            amount: booking.totalPrice,
            currency: 'EGP',
          },
          referenceId: booking._id,
          referenceType: 'TourBooking',
          isRead: faker.datatype.boolean(),
          createdAt: new Date(booking.createdAt.getTime() + 1000), // 1 sec later
        });
      }
      
      if (booking.guideId) {
        notificationsToCreate.push({
          userId: booking.touristId,
          type: 'GUIDE_ASSIGNED',
          params: {
            guideName: 'Your Guide',
          },
          referenceId: booking._id,
          referenceType: 'TourBooking',
          isRead: faker.datatype.boolean(),
        });
        
        notificationsToCreate.push({
          userId: booking.guideId,
          type: 'NEW_ASSIGNMENT',
          params: {
            landmarkName: 'a landmark',
            date: booking.date.toISOString().split('T')[0],
          },
          referenceId: booking._id,
          referenceType: 'TourBooking',
          isRead: faker.datatype.boolean(),
        });
      }
    }
  }

  const insertedNotifications = await Notification.insertMany(notificationsToCreate);

  console.log(`✅ Seeded ${insertedNotifications.length} Notifications`);
  
  return insertedNotifications;
};

module.exports = seedNotifications;
