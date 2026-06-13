const mongoose = require('mongoose');
const TourBooking = require('../booking/booking.model');
const Landmark = require('../landmark/landmark.model');
const TourGuideProfile = require('../guide/guide.model');
const User = require('../auth/auth.model');

/**
 * 1. Platform Overview (KPIs) with Growth Analytics
 */
const getPlatformOverview = async () => {
  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const sameDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());

  const [
    lifetimeStats,
    thisMonthStats,
    lastMonthStats,
    landmarkCount,
    guideCount,
    totalTourists,
    thisMonthTourists,
    lastMonthTourists,
    pendingGuides
  ] = await Promise.all([
    // Lifetime Stats
    TourBooking.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, "$totalPrice", 0] } },
          totalBookings: { $sum: 1 },
          statusGroups: { $push: "$status" }
        }
      }
    ]),
    // This Month To Date (MTD)
    TourBooking.aggregate([
      { $match: { createdAt: { $gte: startOfThisMonth } } },
      {
        $group: {
          _id: null,
          revenue: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, "$totalPrice", 0] } },
          bookings: { $sum: 1 }
        }
      }
    ]),
    // Last Month To Date (LMTD - for fair comparison)
    TourBooking.aggregate([
      { $match: { createdAt: { $gte: startOfLastMonth, $lt: sameDayLastMonth } } },
      {
        $group: {
          _id: null,
          revenue: { $sum: { $cond: [{ $eq: ["$status", "Completed"] }, "$totalPrice", 0] } },
          bookings: { $sum: 1 }
        }
      }
    ]),
    Landmark.countDocuments(),
    TourGuideProfile.countDocuments({ licenseStatus: 'Approved' }),
    User.countDocuments({ role: 'Tourist' }),
    // New Tourists this month vs last
    User.countDocuments({ role: 'Tourist', createdAt: { $gte: startOfThisMonth } }),
    User.countDocuments({ role: 'Tourist', createdAt: { $gte: startOfLastMonth, $lt: sameDayLastMonth } }),
    TourGuideProfile.countDocuments({ licenseStatus: 'Pending' })
  ]);

  const lStats = lifetimeStats[0] || { totalRevenue: 0, totalBookings: 0, statusGroups: [] };
  const tmStats = thisMonthStats[0] || { revenue: 0, bookings: 0 };
  const lmStats = lastMonthStats[0] || { revenue: 0, bookings: 0 };

  // Calculate Growth Percentage
  const calculateGrowth = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return parseFloat((((current - previous) / previous) * 100).toFixed(1));
  };

  const revenueGrowth = calculateGrowth(tmStats.revenue, lmStats.revenue);
  const bookingsGrowth = calculateGrowth(tmStats.bookings, lmStats.bookings);
  const touristsGrowth = calculateGrowth(thisMonthTourists, lastMonthTourists);

  // Count by status
  const bookingsByStatus = lStats.statusGroups.reduce((acc, status) => {
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  return {
    totalRevenue: lStats.totalRevenue,
    totalBookings: lStats.totalBookings,
    totalTourists: totalTourists,
    totalLandmarks: landmarkCount,
    totalGuides: guideCount,
    pendingApplications: pendingGuides,
    bookingsByStatus,
    growth: {
      revenue: revenueGrowth,
      bookings: bookingsGrowth,
      tourists: touristsGrowth
    }
  };
};

/**
 * 2. Revenue Over Time (Chart Data)
 */
const getRevenueOverTime = async (period = 'monthly', startDate, endDate) => {
  let format = "%Y-%m";
  if (period === 'daily') format = "%Y-%m-%d";
  if (period === 'weekly') format = "%G-W%V"; // Year-WeekNumber
  if (period === 'yearly') format = "%Y";

  const match = { status: 'Completed' };

  // Add date range filter if provided
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }

  return await TourBooking.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format, date: "$createdAt" } },
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 }
      }
    },
    { $sort: { "_id": 1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        revenue: 1,
        bookings: 1
      }
    }
  ]);
};

/**
 * 3. Top Landmarks (by Revenue)
 * @param {number} limit - Number of landmarks to return
 * @param {string} locale - Language code (EN/AR/FR)
 */
const getTopLandmarks = async (limit = 10, locale = 'EN') => {
  const localeUpper = (locale || 'EN').toUpperCase();

  const results = await TourBooking.aggregate([
    { $match: { status: 'Completed' } },
    {
      $group: {
        _id: "$landmarkId",
        totalRevenue: { $sum: "$totalPrice" },
        bookingCount: { $sum: 1 }
      }
    },
    { $sort: { totalRevenue: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'landmarks',
        localField: '_id',
        foreignField: '_id',
        as: 'landmarkDetails'
      }
    },
    { $unwind: "$landmarkDetails" },
    {
      $project: {
        _id: 0,
        name: "$landmarkDetails.name",
        translations: "$landmarkDetails.translations",
        totalRevenue: 1,
        bookingCount: 1,
        avgRating: "$landmarkDetails.averageRating"
      }
    }
  ]);

  // Localize landmark names
  return results.map(item => {
    const translation = item.translations?.find(t => t.languageCode === localeUpper);
    const name = translation?.localizedName || item.translations?.find(t => t.languageCode === 'EN')?.localizedName || item.name;
    return { ...item, name, translations: undefined };
  });
};

/**
 * 4. Guide Performance (Leaderboard)
 */
const getGuidePerformance = async () => {
  return await TourBooking.aggregate([
    { $match: { status: 'Completed', guideId: { $ne: null } } },
    {
      $group: {
        _id: "$guideId",
        completedTours: { $sum: 1 },
        totalEarnings: { $sum: "$totalPrice" }
      }
    },
    {
      $lookup: {
        from: 'tourguideprofiles',
        localField: '_id',
        foreignField: '_id',
        as: 'profile'
      }
    },
    { $unwind: "$profile" },
    {
      $lookup: {
        from: 'users',
        localField: 'profile.userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 0,
        id: "$profile._id",
        slug: "$profile.slug",
        name: { $concat: ["$user.firstName", " ", "$user.lastName"] },
        completedTours: 1,
        totalEarnings: 1,
        avgRating: "$profile.rating"
      }
    },
    { $sort: { completedTours: -1 } }
  ]);
};

/**
 * 5. User Growth (New Tourists)
 */
const getUserGrowth = async (period = 'monthly', startDate, endDate) => {
  let format = "%Y-%m";
  if (period === 'daily') format = "%Y-%m-%d";
  if (period === 'yearly') format = "%Y";

  const match = { role: 'Tourist' };

  // Add date range filter if provided
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }

  return await User.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format, date: "$createdAt" } },
        newUsers: { $sum: 1 }
      }
    },
    { $sort: { "_id": 1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        newUsers: 1
      }
    }
  ]);
};

module.exports = {
  getPlatformOverview,
  getRevenueOverTime,
  getTopLandmarks,
  getGuidePerformance,
  getUserGrowth
};
