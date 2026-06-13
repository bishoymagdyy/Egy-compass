class ApiError extends Error {
  constructor(statusCode, message, code = null, params = {}, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    
    // If the 3rd argument passed was actually the boolean isOperational (legacy usage)
    if (typeof code === 'boolean') {
      this.isOperational = code;
      this.code = null;
      this.params = {};
    } else {
      this.code = code;
      this.isOperational = isOperational;
      this.params = params;
    }

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;

