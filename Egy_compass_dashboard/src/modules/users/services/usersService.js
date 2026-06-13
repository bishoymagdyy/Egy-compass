import { api } from "@/src/lib/axios";

export const usersService = {
  getUsers: async (params) => {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },

  toggleSuspension: async (userId) => {
    const { data } = await api.patch(`/admin/users/${userId}/suspend`);
    return data.data;
  },

  getUserById: async (userId, params) => {
    const { data } = await api.get(`/admin/users/${userId}`, { params });
    return data.data;
  }
};
