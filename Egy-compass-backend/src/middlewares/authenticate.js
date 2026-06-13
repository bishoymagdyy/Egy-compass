const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');

const extractToken = (req) => {
  const appType = req.headers['x-app-type'];
  const prefix = appType === 'dashboard' ? 'admin_' : (appType === 'user' ? 'user_' : '');
  
  const tokenName = `${prefix}access_token`;

  // 1. Prefer httpOnly cookie (browser clients) specific to the app
  if (req.cookies?.[tokenName]) return req.cookies[tokenName];
  // Fallback to legacy cookie name if present
  if (req.cookies?.access_token) return req.cookies.access_token;
  
  // 2. Fall back to Authorization header (Postman / API clients)
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1];
  return null;
};

const authenticate = (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next(new ApiError(401, 'Please authenticate', 'ERR_PLEASE_AUTHENTICATE'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { userId, role, tokenVersion }
    next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired token', 'ERR_INVALID_OR_EXPIRED_TOKEN'));
  }
};

const optionalAuthenticate = (req, res, next) => {
  const token = extractToken(req);

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    // If token is invalid/expired, treat as unauthenticated
    next();
  }
};

module.exports = {
    authenticate,
    optionalAuthenticate
};
