/**
 * Locale Middleware
 * Extracts locale from:
 * 1. x-locale header (sent by dashboard)
 * 2. req.user.languagePref (from JWT token)
 * 3. Falls back to 'EN'
 */
const getLocale = (req) => {
  // 1. Check x-locale header or NEXT_LOCALE cookie
  const headerLocale = req.headers['x-locale'] || (req.cookies && req.cookies['NEXT_LOCALE']);
  if (headerLocale && ['EN', 'AR', 'FR'].includes(headerLocale.toUpperCase())) {
    return headerLocale.toUpperCase();
  }

  // 2. Fall back to JWT language preference
  if (req.user?.languagePref && ['EN', 'AR', 'FR'].includes(req.user.languagePref)) {
    return req.user.languagePref;
  }

  // 3. Default
  return 'EN';
};

const localeMiddleware = (req, res, next) => {
  req.locale = getLocale(req);
  next();
};

module.exports = { getLocale, localeMiddleware };