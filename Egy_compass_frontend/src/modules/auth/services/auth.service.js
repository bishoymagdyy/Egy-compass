import { api } from "@/src/lib/axios";

export const authService = {
  /**
   * Registers a new tourist account.
   */
  register: async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  /**
   * Submits credentials to the backend.
   * Returns the user object. The backend automatically sets HttpOnly cookies.
   */
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data.data.user;
  },

  /**
   * Fetches the current user using the HttpOnly cookie.
   */
  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data.data.user;
  },

  /**
   * Clears the cookies from the server side.
   */
  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  /**
   * Verifies email address using the token from the email link.
   */
  verifyEmail: async (token) => {
    const response = await api.post("/auth/verify-email", { token });
    return response.data;
  },

  /**
   * Resends verification email using the expired token.
   */
  resendVerificationEmail: async (token) => {
    const response = await api.post("/auth/verify-email", { token, resend: true });
    return response.data;
  },

  /**
   * Resends verification email using the user's email address.
   */
  resendVerificationByEmail: async (email) => {
    const response = await api.post("/auth/verify-email", { email, resend: true });
    return response.data;
  },

  /**
   * Requests a password reset link.
   */
  forgotPassword: async ({ email }) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  /**
   * Sets a new password using the token sent to the email.
   */
  resetPassword: async (token, password, confirmPassword) => {
    const response = await api.post("/auth/reset-password", { 
      token, 
      password,
      confirmPassword
    });
    return response.data;
  },

  /**
   * Updates the user's avatar image URL.
   */
  updateAvatar: async (profileImage) => {
    const response = await api.patch("/auth/me/avatar", { profileImage });
    return response.data.data.user;
  }
};
