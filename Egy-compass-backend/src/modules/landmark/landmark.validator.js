const { z } = require('zod');

// Location sub-schema (reusable)
const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1).default('Egypt'),
});

// Translation sub-schema
const translationSchema = z.object({
  languageCode: z.enum(['EN', 'AR', 'FR']),
  localizedName: z.string().min(1),
  localizedDescription: z.string().min(1),
});



const createLandmarkSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(150),
  heroImageUrl: z.string().url().optional(),
  galleryUrls: z.array(z.string().url()).max(10).optional().default([]),
  location: locationSchema,
  tags: z.array(z.string().trim().toLowerCase()).max(20).optional().default([]),
  openingHours: z.string().max(200).optional(),
  ticketPrice: z.number().min(0, 'Ticket price cannot be negative').default(0),
  translations: z.array(translationSchema).optional().default([]),
});

const updateLandmarkSchema = createLandmarkSchema.partial();

const listLandmarksQuerySchema = z.object({
  city: z.string().optional(),
  tag: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  sort: z.enum(['name', 'ticketPrice', 'averageRating', 'createdAt']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  search: z.string().max(100).optional(),
  showInactive: z.preprocess((val) => val === 'true', z.boolean()).optional().default(false),
});

const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(0.1).max(500).default(10), // km, capped at 500km
});

const getAvailabilitySchema = z.object({
  from: z.coerce.date({ invalid_type_error: 'From date must be a valid date string' }),
  to: z.coerce.date({ invalid_type_error: 'To date must be a valid date string' }),
}).refine((data) => {
  const d1 = new Date(data.from);
  const d2 = new Date(data.to);
  const diffTime = Math.abs(d2 - d1);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return d2 >= d1 && diffDays <= 60;
}, {
  message: 'Invalid date range. Maximum range is 60 days and "to" must be after "from".',
  path: ['to'],
});

const getLandmarkGuidesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  date: z.coerce.date().optional(), // Filter guides by day-of-week availability
});

module.exports = {
  createLandmarkSchema,
  updateLandmarkSchema,
  listLandmarksQuerySchema,
  nearbyQuerySchema,
  getAvailabilitySchema,
  getLandmarkGuidesQuerySchema,
};
