const User = require('../modules/auth/auth.model');
const ApiError = require('../utils/ApiError');

const requireFreshUser = async (req, res, next) => {
  try {
    // req.user is set by the authenticate middleware
    if (!req.user || !req.user.userId) {
      return next(new ApiError(401, 'Please authenticate', 'ERR_PLEASE_AUTHENTICATE'));
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      return next(new ApiError(401, 'User no longer exists', 'ERR_USER_NO_LONGER_EXISTS'));
    }

    if (!user.isActive) {
      return next(new ApiError(401, 'Account is deactivated', 'ERR_ACCOUNT_IS_DEACTIVATED'));
    }

    if (user.isSuspended) {
      return next(new ApiError(401, 'Account is suspended', 'ERR_ACCOUNT_IS_SUSPENDED'));
    }

    if (user.tokenVersion !== req.user.tokenVersion) {
      return next(new ApiError(401, 'Token is no longer valid. Please login again.', 'ERR_TOKEN_IS_NO_LONGER_VALID_PLEASE_LOGIN_AGAIN'));
    }

    // Replace the JWT payload with the full user document
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = requireFreshUser;
