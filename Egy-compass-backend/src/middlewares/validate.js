const logger = require('../config/logger');
const ApiError = require('../utils/ApiError');

const validate = (schema, location = 'all') => (req, res, next) => {
  let data;

  if (location === 'all') {
    // Backwards compatibility: Merge everything
    data = { ...req.params, ...req.query, ...req.body };
  } else {
    // New usage: Target specific location
    data = req[location];
  }

  const result = schema.safeParse(data);

  if (!result.success) {
    const errorMessages = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join(', ');
    return next(new ApiError(400, errorMessages));
  }

  // Update the correct location with validated/coerced data
  if (location === 'all') {
    req.body = { ...req.body, ...result.data };
  } else {
    req[location] = result.data;
  }

  logger.debug(`Validation successful for ${req.method} ${req.originalUrl} (source: ${location})`);
  return next();
};

module.exports = validate;
