import { api } from "@/src/lib/axios";

export const authService = {
  /**
   * Submits credentials to the backend.
   * Returns the user object. The backend automatically sets HttpOnly cookies.
   */
  login: async (credentials) => {
    const response = await api.post("/auth/login", {
      email: credentials.email,
      password: credentials.password
    });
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
   * Updates the user's profile avatar.
   */
  updateAvatar: async (profileImage) => {
    const response = await api.patch("/auth/me/avatar", { profileImage });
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
   * Requests a password reset link.
   */
  forgotPassword: async (email) => {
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
  }
};
