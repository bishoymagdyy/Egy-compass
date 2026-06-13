const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middlewares/errorHandler');
const { localeMiddleware } = require('./middlewares/locale');
const ApiError = require('./utils/ApiError');

const app = express();

// Trust the reverse proxy (e.g. Railway, Vercel) to accurately read the client's IP from X-Forwarded-For
// Required for express-rate-limit to work without throwing ERR_ERL_UNEXPECTED_X_FORWARDED_FOR
// app.set('trust proxy', 1);

// Set security HTTP headers
app.use(helmet());

// Parse JSON request body
app.use(express.json());

// Parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// Parse cookies — MUST be before any route handlers
app.use(cookieParser());

// Locale middleware - extracts x-locale header and sets req.locale
app.use(localeMiddleware);

// Enable CORS with credentials support for the frontend clients
app.use(cors({
  origin: [
    'http://localhost:3000', // Dashboard
    'http://localhost:3001', // Frontend User
    process.env.DASHBOARD_URL,
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  credentials: true, // CRITICAL: allows cookies to be sent cross-origin
  allowedHeaders: ['Content-Type', 'Authorization', 'x-locale', 'x-app-type'],
}));

// Rate Limiter — skip entirely in development to avoid pain during hot-reload
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes (was 15 * 60 * 100 = 90s — typo!)
  max: process.env.NODE_ENV === 'production' ? 100 : 0, // 0 = disabled in dev
  skip: () => process.env.NODE_ENV !== 'production',
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', environment: process.env.NODE_ENV });
});

// v1 API Routes
const authRoutes = require('./modules/auth/auth.routes');
const guideRoutes = require('./modules/guide/guide.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const landmarkRoutes = require('./modules/landmark/landmark.routes');
const bookingRoutes = require('./modules/booking/booking.routes');
const itineraryRoutes = require('./modules/itinerary/itinerary.routes');
const paymentRoutes = require('./modules/payment/payment.routes');
const notificationRoutes = require('./modules/notification/notification.routes');
const reviewRoutes = require('./modules/review/review.routes');
const aiRoutes = require('./modules/ai/ai.routes');
const touristRoutes = require('./modules/tourist/tourist.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/guides', guideRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/landmarks', landmarkRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/itineraries', itineraryRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/tourists', touristRoutes);


// Send 404 for any unknown api request
app.use((req, res, next) => {
  next(new ApiError(404, 'Not found', 'ERR_NOT_FOUND'));
});

// Global error handler
app.use(errorHandler);

module.exports = app;
