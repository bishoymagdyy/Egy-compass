const Notification = require('./notification.model');
const { getNotificationContent } = require('./notification.templates');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const Landmark = require('../landmark/landmark.model');
const { localize } = require('../../utils/localize');

/**
 * Renders a raw notification document (which stores type + params, not text)
 * into a client-ready object by resolving the title/body from templates
 * using the caller's current language preference.
 *
 * @param {object} notification - Lean notification document from the DB
 * @param {string} locale       - User's current languagePref (EN / AR / FR)
 * @returns {object}            - Notification with rendered title and body appended
 */
const renderNotification = (notification, locale) => {
  const { title, body } = getNotificationContent(
    notification.type,
    locale,
    notification.params || {}
  );
  return { ...notification, title, body };
};

// ─── GET: My Notifications ────────────────────────────────────────────────────
exports.getMyNotifications = AsyncHandler(async (req, res) => {
  const userId   = req.user.userId;
  const locale   = req.user.languagePref || req.locale || 'EN';
  const page     = parseInt(req.query.page)  || 1;
  const limit    = parseInt(req.query.limit) || 20;
  const isRead   = req.query.isRead;

  const skip = (page - 1) * limit;

  const filter = { userId };
  if (isRead !== undefined) {
    filter.isRead = isRead === 'true';
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort('-createdAt')
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, isRead: false }),
  ]);

  // Bulk resolve landmark IDs to localized names
  const landmarkIds = [...new Set(notifications.map(n => n.params?.landmarkId).filter(Boolean))];
  const landmarks = await Landmark.find({ _id: { $in: landmarkIds } }).select('name translations').lean();
  const landmarkMap = new Map(landmarks.map(l => [l._id.toString(), localize(l, locale).name]));

  // Render title + body from templates using the user's current language
  const rendered = notifications.map(n => {
    if (n.params && n.params.landmarkId) {
      const localizedName = landmarkMap.get(n.params.landmarkId.toString());
      if (localizedName) {
        n.params.landmark = localizedName;
      }
    }
    return renderNotification(n, locale);
  });

  res.status(200).json(new ApiResponse(200, {
    results: rendered,
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  }, 'Notifications fetched successfully'));
});

// ─── PATCH: Mark single notification as read ──────────────────────────────────
exports.markAsRead = AsyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const locale = req.user.languagePref || req.locale || 'EN';
  const { id } = req.params;

  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId },
    { isRead: true },
    { new: true, lean: true }
  );

  if (!notification) {
    return res.status(404).json(new ApiResponse(404, null, 'Notification not found'));
  }

  // Resolve landmark name for this single notification
  if (notification.params && notification.params.landmarkId) {
    const landmark = await Landmark.findById(notification.params.landmarkId).select('name translations').lean();
    if (landmark) {
      notification.params.landmark = localize(landmark, locale).name;
    }
  }

  res.status(200).json(new ApiResponse(200, renderNotification(notification, locale), 'Notification marked as read'));
});

// ─── PATCH: Mark all notifications as read ────────────────────────────────────
exports.markAllAsRead = AsyncHandler(async (req, res) => {
  const userId = req.user.userId;

  await Notification.updateMany(
    { userId, isRead: false },
    { isRead: true }
  );

  res.status(200).json(new ApiResponse(200, null, 'All notifications marked as read'));
});
