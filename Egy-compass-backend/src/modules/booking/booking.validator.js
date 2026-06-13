const { z } = require('zod');

/**
 * Validates a new booking request from a Tourist
 */
const createBookingSchema = z.object({
  landmarkId: z.string().min(1, 'Invalid Landmark ID'),
  date: z.coerce.date().refine(date => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today UTC
    return date >= today;
  }, {
    message: "Booking date must be today or in the future"
  }),
  time: z.string().optional(),
  groupSize: z.number().int().min(1, 'Minimum group size is 1').max(100, 'Maximum group size is 100').default(1),
  guideId: z.string().min(1, 'Invalid Guide Profile ID').optional(),
  requestGuide: z.boolean().default(false),
  specialRequests: z.string().max(500, 'Special requests cannot exceed 500 characters').optional(),
});

/**
 * Validates status updates (Admin/Guide Only)
 * Enforces requirement of cancelReason if status is 'Cancelled'
 */
const updateStatusSchema = z.object({
  status: z.enum(['Confirmed', 'Completed', 'Cancelled']),
  cancelReason: z.string().max(300).optional(),
}).refine(data => {
  if (data.status === 'Cancelled' && !data.cancelReason) {
    return false;
  }
  return true;
}, {
  message: "Cancellation reason is required when status is 'Cancelled'",
  path: ['cancelReason']
});

/**
 * Admin-only guide assignment
 */
const assignGuideSchema = z.object({
  guideId: z.string().min(1, 'Invalid Guide Profile ID').nullable(),
});

/**
 * Pagination and status filtering for list endpoints
 */
const listBookingsQuerySchema = z.object({
  status: z.preprocess((val) => val === '' ? undefined : val, z.enum(['Pending', 'Confirmed', 'Cancelled', 'Completed']).optional()),
  search: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

module.exports = {
  createBookingSchema,
  updateStatusSchema,
  assignGuideSchema,
  listBookingsQuerySchema,
};
