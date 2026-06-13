const express = require('express');
const router = express.Router();
const notificationController = require('./notification.controller');
const { authenticate } = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const notificationService = require('./notification.service');

// All notification routes require authentication
router.use(authenticate);

router.get('/', notificationController.getMyNotifications);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:id/read', notificationController.markAsRead);

// DEBUG: Create test notification (Admin only)
router.post(
  '/test',
  authorize('Admin'),
  async (req, res) => {
    try {
      const Notification = require('./notification.model');
      const { getNotificationContent } = require('./notification.templates');

      const locale = req.user.languagePref || req.locale || 'EN';

      const testTypes = [
        'BOOKING_CREATED',
        'BOOKING_CANCELLED',
        'PAYMENT_SUCCESS',
        'ITINERARY_CONFIRMED',
        'GUIDE_ASSIGNED',
        'GUIDE_APPROVED',
        'NEW_ASSIGNMENT',
      ];

      const randomType = testTypes[Math.floor(Math.random() * testTypes.length)];
      const testParams = { landmark: 'Pyramids of Giza', amount: '500' };

      // Store only type + params — no rendered text in the DB
      const notification = await Notification.create({
        userId: req.user.userId,
        type: randomType,
        params: testParams,
        referenceId: null,
        referenceType: null,
        isRead: false,
      });

      // Render for the response preview using current locale
      const { title, body } = getNotificationContent(randomType, locale, testParams);

      res.status(201).json({
        success: true,
        notification: { ...notification.toObject(), title, body },
        locale,
      });
    } catch (error) {
      console.error('[Test Notification Error]', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

module.exports = router;
