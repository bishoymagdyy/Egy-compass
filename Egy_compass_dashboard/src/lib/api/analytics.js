import { api } from '../axios';

/**
 * Fetch general platform KPIs (Revenue, Bookings, Tourists, Guides)
 */
export const getPlatformOverview = async () => {
  const response = await api.get('/admin/analytics/overview');
  return response.data;
};

/**
 * Fetch revenue trajectory data for charts
 * @param {string} period - 'daily', 'weekly', 'monthly', 'yearly'
 * @param {string} startDate - optional ISO date
 * @param {string} endDate - optional ISO date
 */
export const getRevenueOverTime = async (period = 'daily', startDate, endDate) => {
  let url = `/admin/analytics/revenue?period=${period}`;
  if (startDate) url += `&startDate=${startDate}`;
  if (endDate) url += `&endDate=${endDate}`;
  const response = await api.get(url);
  return response.data;
};

/**
 * Fetch top performing landmarks
 */
export const getTopLandmarks = async (limit = 5) => {
  const response = await api.get(`/admin/analytics/landmarks/top?limit=${limit}`);
  return response.data;
};

/**
 * Fetch guide performance leaderboard
 */
export const getGuidePerformance = async () => {
  const response = await api.get('/admin/analytics/guides/performance');
  return response.data;
};

/**
 * Fetch user registration growth trend
 */
export const getUserGrowth = async (period = 'monthly', startDate, endDate) => {
  let url = `/admin/analytics/users/growth?period=${period}`;
  if (startDate) url += `&startDate=${startDate}`;
  if (endDate) url += `&endDate=${endDate}`;
  const response = await api.get(url);
  return response.data;
};
