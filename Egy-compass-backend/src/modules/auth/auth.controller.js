const authService = require('./auth.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const ApiError = require('../../utils/ApiError');

const register = AsyncHandler(async (req, res) => {
  const user = await authService.register(req.body);

  res.status(201).json(new ApiResponse(201, { user }, 'User registered correctly. Check email for verification.'));
});

// Cookie config shared by login and refresh
// With the Next.js proxy, cookies are same-origin (first-party) so Safari ITP is not an issue.
// We still use SameSite=None for production to support both proxied and direct API access (dashboard).
const isProduction = process.env.NODE_ENV === 'production';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  partitioned: isProduction,
};

const getPrefix = (req) => {
  const appType = req.headers['x-app-type'];
  return appType === 'dashboard' ? 'admin_' : (appType === 'user' ? 'user_' : '');
};

const login = AsyncHandler(async (req, res) => {
  const { user, tokens } = await authService.login(req.body);
  const prefix = getPrefix(req);

  // Set tokens as httpOnly cookies — never exposed to JS in the browser
  res.cookie(`${prefix}access_token`, tokens.accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });
  res.cookie(`${prefix}refresh_token`, tokens.refreshToken, {
    ...COOKIE_OPTIONS,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // Only return the safe user object — no tokens in the body
  res.status(200).json(new ApiResponse(200, { user }, 'User logged in successfully'));
});

const refresh = AsyncHandler(async (req, res) => {
  const prefix = getPrefix(req);
  // Read refresh token from httpOnly cookie instead of the request body
  const tokenName = `${prefix}refresh_token`;
  const token = req.cookies?.[tokenName] || req.cookies?.refresh_token;
  if (!token) {
    res.clearCookie(`${prefix}access_token`, COOKIE_OPTIONS);
    res.clearCookie(`${prefix}refresh_token`, COOKIE_OPTIONS);
    throw new ApiError(401, 'No refresh token provided', 'ERR_NO_REFRESH_TOKEN_PROVIDED');
  }

  try {
    const tokens = await authService.refreshToken(token);

    // Rotate: issue fresh cookies
    res.cookie(`${prefix}access_token`, tokens.accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000,
    });
    res.cookie(`${prefix}refresh_token`, tokens.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json(new ApiResponse(200, null, 'Tokens refreshed successfully'));
  } catch (error) {
    // If the refresh token is expired or invalid, we MUST clear the cookies
    // Otherwise Next.js middleware traps the user in an infinite redirect loop
    res.clearCookie(`${prefix}access_token`, COOKIE_OPTIONS);
    res.clearCookie(`${prefix}refresh_token`, COOKIE_OPTIONS);
    throw error;
  }
});

const getMe = AsyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user.userId);
  res.status(200).json(new ApiResponse(200, { user }, 'User profile fetched successfully'));
});

const verifyEmail = AsyncHandler(async (req, res) => {
  const isResend = req.body.resend === true || req.body.resend === 'true';
  const token = req.query.token || req.body.token;
  const email = req.body.email;
  
  await authService.verifyEmail(token, isResend, email);

  const message = isResend 
    ? 'Verification email resent successfully' 
    : 'Email verified successfully';

  res.status(200).json(new ApiResponse(200, null, message));
});

const forgotPassword = AsyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);

  res.status(200).json(new ApiResponse(200, null, 'A reset link has been sent to your email address.'));
});

const resetPassword = AsyncHandler(async (req, res) => {
  await authService.resetPassword(req.query.token || req.body.token, req.body.password);

  res.status(200).json(new ApiResponse(200, null, 'Password reset successfully. Please login with your new password.'));
});

const logout = AsyncHandler(async (req, res) => {
  await authService.logout(req.user.userId);
  const prefix = getPrefix(req);

  // Clear both cookies from the browser
  res.clearCookie(`${prefix}access_token`, COOKIE_OPTIONS);
  res.clearCookie(`${prefix}refresh_token`, COOKIE_OPTIONS);
  
  // Also clear legacy cookies just in case
  if (prefix !== '') {
    res.clearCookie('access_token', COOKIE_OPTIONS);
    res.clearCookie('refresh_token', COOKIE_OPTIONS);
  }

  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully from all devices'));
});

const updateLanguage = AsyncHandler(async (req, res) => {
  const user = await authService.updateLanguage(req.user.userId, req.body.languagePref);

  res.status(200).json(new ApiResponse(200, { user }, 'Language preference updated successfully'));
});

const updateAvatar = AsyncHandler(async (req, res) => {
  const { profileImage } = req.body;
  if (!profileImage) {
    throw new ApiError(400, 'Profile image URL is required', 'ERR_PROFILE_IMAGE_URL_IS_REQUIRED');
  }

  const user = await authService.updateAvatar(req.user.userId, profileImage);

  res.status(200).json(new ApiResponse(200, { user }, 'Profile image updated successfully'));
});

module.exports = {
  register,
  login,
  refresh,
  getMe,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout,
  updateLanguage,
  updateAvatar,
};
