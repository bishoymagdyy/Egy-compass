import { api } from "@/src/lib/axios";

/**
 * Notifications Service
 * Handles API interactions for notifications
 */
export const notificationsService = {
  /**
   * Get current user's notifications
   * Returns { results: [], unreadCount, pagination: {} }
   */
  async getNotifications(params = {}) {
    const response = await api.get('/notifications', { params });
    return response.data.data;
  },

  /**
   * Mark a single notification as read
   */
  async markAsRead(id) {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data.data;
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  },

  /**
   * Create test notification (Admin only - for testing)
   */
  async createTestNotification(data = {}) {
    const response = await api.post('/notifications/test', data);
    return response.data;
  },
};