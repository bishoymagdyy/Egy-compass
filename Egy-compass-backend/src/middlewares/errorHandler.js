const logger = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  // Use explicit fallbacks so undefined fields never slip through
  const statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let code = err.code || null;
  let params = err.params || {};

  // Handle Mongoose Duplicate Key error (e.g. duplicate email)
  if (err.name === 'MongoServerError' && err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    message = `Duplicate value for field: ${field}`;
    code = 'DUPLICATE_RESOURCE';
    params = { field };
  } else if (err.name === 'CastError') {
    // Handle Mongoose CastError (e.g. invalid ObjectId)
    message = `Invalid ${err.path}: ${err.value}`;
    code = 'INVALID_ID';
    params = { path: err.path, value: err.value };
  } else if (err.name === 'ValidationError') {
    // Handle Mongoose ValidationError
    message = Object.values(err.errors).map((val) => val.message).join(', ');
    code = 'VALIDATION_ERROR';
  }

  // Use a default code if none is provided via ApiError
  if (!code) {
    code = statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST';
  }

  // Log the error
  logger.error(`${statusCode} - ${code} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  if (statusCode === 500 && process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  const { translateError } = require('../utils/errorTranslations');

  // Translate message if locale is provided
  // req.locale is set by localeMiddleware ('EN', 'AR', 'FR')
  const locale = (req.locale || 'en').toLowerCase();
  const translatedMessage = translateError({ code, message, params }, locale);
  
  res.status(statusCode).json({
    success: false,
    message: translatedMessage,
    code,
    // Only expose stack trace in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
