const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('./auth.model');
const ApiError = require('../../utils/ApiError');
const logger = require('../../config/logger');
const { sendMail } = require('../../utils/mailer');

/**
 * Generate Access and Refresh Tokens
 */
const generateAuthTokens = (user) => {
  const jwtPayload = {
    userId: user._id,
    role: user.role,
    languagePref: user.languagePref || 'EN',
    tokenVersion: user.tokenVersion,
  };

  const accessToken = jwt.sign(jwtPayload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  const refreshToken = jwt.sign(jwtPayload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
  });

  return { accessToken, refreshToken };
};

/**
 * Send Verification Email
 */
const sendVerificationEmail = async (user) => {
  const verificationToken = crypto.randomBytes(32).toString('hex');
  user.emailVerificationToken = verificationToken;
  user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  await user.save();

  const isTourist = user.role === 'Tourist';
  const baseUrl = isTourist ? process.env.FRONTEND_URL : process.env.DASHBOARD_URL;
  const path = '/verify-email';
  const verificationUrl = `${baseUrl}${path}?token=${verificationToken}`;

  // Testing Strategy: Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log('-----------------------------------------');
    console.log(`Verification URL for ${user.email}:`);
    console.log(verificationUrl);
    console.log('-----------------------------------------');
  }

  const emailTemplates = require('../notification/email.templates');
  const { subject, html } = emailTemplates.getAuthVerifyEmail(user.firstName || 'Explorer', verificationUrl);

  await sendMail({
    to: user.email,
    subject,
    html,
  });
};

/**
 * Register new user (Role: Tourist)
 */
const register = async (userData) => {
  const { email, password, firstName, lastName, profileImage } = userData;

  if (await User.findOne({ email })) {
    throw new ApiError(400, 'Email already taken', 'ERR_EMAIL_TAKEN');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    email,
    firstName,
    lastName,
    passwordHash,
    profileImage,
    role: 'Tourist',
    tokenVersion: 0,
  });

  // Send verification email (Asyncly, don't block registration)
  sendVerificationEmail(user).catch(err => console.error('Verification email failed:', err));

  const userObj = user.toObject();
  delete userObj.passwordHash;
  return userObj;
};

/**
 * Login user
 */
const login = async ({ email, password, googleId, firstName, lastName, profileImage }) => {
  let user = await User.findOne({ email }).select('+passwordHash');
  
  if (googleId) {
    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
        user.emailVerified = true;
      } else if (user.googleId !== googleId) {
        throw new ApiError(401, 'Invalid Google account link', 'ERR_INVALID_GOOGLE_LINK');
      }
      
      if (!user.profileImage && profileImage) {
        user.profileImage = profileImage;
      }
      await user.save();
    } else {
      user = await User.create({
        email,
        firstName: firstName || 'Explorer',
        lastName: lastName || '',
        profileImage,
        googleId,
        role: 'Tourist',
        emailVerified: true,
        tokenVersion: 0,
      });
    }
  } else {
    if (!user) {
      throw new ApiError(401, 'Incorrect email or password', 'ERR_INCORRECT_CREDENTIALS');
    }

    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordMatch) {
      logger.warn(`Failed login attempt (incorrect password) for: ${email}`);
      throw new ApiError(401, 'Incorrect email or password', 'ERR_INCORRECT_CREDENTIALS');
    }
  }

  if (!user.isActive) {
    throw new ApiError(401, 'Account is deactivated', 'ERR_ACCOUNT_DEACTIVATED');
  }

  if (user.isSuspended) {
    throw new ApiError(401, 'Account is suspended', 'ERR_ACCOUNT_SUSPENDED');
  }

  if (!user.emailVerified) {
    await sendVerificationEmail(user);
    throw new ApiError(403, 'Email is not verified. A new verification link has been sent to your inbox.', 'ERR_EMAIL_NOT_VERIFIED');
  }

  const tokens = generateAuthTokens(user);

  // Update last login
  user.lastLoginAt = new Date();
  await user.save();

  logger.info(`Successful login for user: ${user.email}`);

  const userObj = user.toObject();
  delete userObj.passwordHash;

  return { user: userObj, tokens };
};

/**
 * Refresh access token
 */
const refreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    
    // DB fetch required for refresh token rotation to check latest tokenVersion/suspensions
    const user = await User.findById(decoded.userId);

    if (!user || user.isSuspended || !user.isActive) {
      throw new Error();
    }

    if (user.tokenVersion !== decoded.tokenVersion) {
      throw new Error();
    }

    return generateAuthTokens(user);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired refresh token', 'ERR_INVALID_REFRESH_TOKEN');
  }
};

/**
 * Verify Email
 */
const verifyEmail = async (token, resend = false, email = null) => {
  let user;
  if (token) {
    user = await User.findOne({ emailVerificationToken: token });
  } else if (email) {
    user = await User.findOne({ email });
  }

  if (!user) {
    if (resend && email) {
      // Silent fail for security so we don't leak registered emails
      return true;
    }
    throw new ApiError(400, 'Invalid or expired verification token', 'ERR_INVALID_VERIFICATION_TOKEN');
  }

  if (resend) {
    if (user.emailVerified) {
      throw new ApiError(400, 'Email is already verified', 'ERR_EMAIL_ALREADY_VERIFIED');
    }
    await sendVerificationEmail(user);
    return true;
  }

  // Normal verification check expiry
  if (user.emailVerificationExpires < Date.now()) {
    throw new ApiError(400, 'Verification token expired', 'ERR_INVALID_VERIFICATION_TOKEN');
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return true;
};

/**
 * Forgot Password
 */
const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  // SECURITY: Always return silently — never reveal whether this email is registered.
  // An attacker probing /forgot-password will always get the same 200 response.
  if (!user) return true;

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
  await user.save();

  logger.info(`Password reset token generated for: ${user.email}`);

  const isTourist = user.role === 'Tourist';
  const baseUrl = isTourist ? process.env.FRONTEND_URL : process.env.DASHBOARD_URL;
  const path = '/reset-password';
  const resetUrl = `${baseUrl}${path}?token=${resetToken}`;

  if (process.env.NODE_ENV === 'development') {
    console.log('-----------------------------------------');
    console.log(`Reset URL for ${user.email}:`);
    console.log(resetUrl);
    console.log('-----------------------------------------');
  }

  const emailTemplates = require('../notification/email.templates');
  const { subject, html } = emailTemplates.getAuthResetEmail(user.firstName || 'Explorer', resetUrl);

  await sendMail({
    to: user.email,
    subject,
    html,
  });

  return true;
};

/**
 * Reset Password
 */
const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token', 'ERR_INVALID_RESET_TOKEN');
  }

  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  
  // Increment tokenVersion to invalidate all existing sessions
  user.tokenVersion += 1;
  
  await user.save();

  return true;
};

/**
 * Logout User (Global Logout)
 */
const logout = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');
  }

  // Increment tokenVersion to invalidate all existing sessions globally
  user.tokenVersion += 1;
  await user.save();

  logger.info(`User logged out (Global): ${user.email}`);
  return true;
};

/**
 * Update Language Preference
 */
const updateLanguage = async (userId, languagePref) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { languagePref },
    { new: true, runValidators: true }
  );
  
  if (!user) {
    throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');
  }

  const userObj = user.toObject();
  delete userObj.passwordHash;
  return userObj;
};

/**
 * Update Profile Avatar
 */
const updateAvatar = async (userId, profileImage) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { profileImage },
    { new: true, runValidators: true }
  );
  
  if (!user) {
    throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');
  }

  const userObj = user.toObject();
  delete userObj.passwordHash;
  return userObj;
};

/**
 * Get User by ID
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found', 'ERR_USER_NOT_FOUND');
  }

  const userObj = user.toObject();
  delete userObj.passwordHash;
  return userObj;
};


module.exports = {
  register,
  login,
  refreshToken,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout,
  updateLanguage,
  updateAvatar,

  getUserById,
};
