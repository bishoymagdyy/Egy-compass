import { api } from "@/src/lib/axios";

export const checkoutService = {
  /**
   * Step 1: Create the Booking in the Database
   */
  createBooking: async (payload) => {
    const response = await api.post('/bookings', payload);
    return response.data?.data || response.data;
  },

  /**
   * Step 2: Initiate Payment Session via Paymob
   */
  initiatePayment: async (payload) => {
    const response = await api.post('/payments/checkout', payload);
    return response.data?.data || response.data;
  },

  simulatePayment: async (referenceId, referenceType) => {
    const response = await api.post('/payments/simulate', { referenceId, referenceType });
    return response.data;
  }
};
