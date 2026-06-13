const { z } = require('zod');
const { Types } = require('mongoose');

// Shared utility: check valid ObjectId
const isObjectId = (val) => Types.ObjectId.isValid(val);
const objectIdSchema = z.string().min(1, "ID is required");

// Shared item schema for Tourists
const itineraryItemSchema = z.object({
  landmarkId: objectIdSchema,
  visitOrder: z.number().int().min(1),
  date: z.string().datetime({ message: "Invalid date format, expect ISO 8601 string" }).or(z.literal("")).optional().nullable(),
  time: z.string().regex(/^([0-1]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)").or(z.literal("")).optional().nullable(),
  guideId: objectIdSchema.or(z.literal("")).optional().nullable(),
  durationMinutes: z.number().int().min(30).max(600).optional(),
  specialRequests: z.string().max(300).optional()
});

const featuredItineraryItemSchema = itineraryItemSchema.extend({});

/**
 * Tourist: Create Draft Itinerary
 */
const createItinerarySchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string()).max(10).optional(),
  coverImageUrl: z.string().url().optional(),
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedTitle: z.string().optional(),
    localizedDescription: z.string().optional()
  })).optional(),
  items: z.array(itineraryItemSchema).min(1).max(20)
})
  // Refine 1: Ensure unique visitOrders
  .refine((data) => {
    const orders = data.items.map(i => i.visitOrder);
    return new Set(orders).size === orders.length;
  }, { message: "Each item must have a unique visitOrder", path: ["items"] })
  // Refine 2: Ensure unique combination of landmarkId + date (if date exists)
  .refine((data) => {
    const validItems = data.items.filter(i => i.date);
    const combos = validItems.map(i => `${i.landmarkId}_${i.date.split('T')[0]}`);
    return new Set(combos).size === combos.length;
  }, { message: "Cannot visit the same landmark twice on the same day", path: ["items"] });

/**
 * Tourist: Update Draft Itinerary
 */
const updateItinerarySchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string()).max(10).optional(),
  coverImageUrl: z.string().url().optional(),
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedTitle: z.string().optional(),
    localizedDescription: z.string().optional()
  })).optional(),
  items: z.array(itineraryItemSchema).min(1).max(20).optional()
});

/**
 * Admin: Create Featured Itinerary
 */
const createFeaturedItinerarySchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string()).max(10).optional(),
  coverImageUrl: z.string().url().optional(),
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedTitle: z.string().optional(),
    localizedDescription: z.string().optional()
  })).optional(),
  items: z.array(featuredItineraryItemSchema).min(1).max(20)
});

/**
 * Admin: Update Featured Itinerary
 */
const updateFeaturedSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string()).max(10).optional(),
  coverImageUrl: z.string().url().optional(),
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedTitle: z.string().optional(),
    localizedDescription: z.string().optional()
  })).optional(),
  items: z.array(featuredItineraryItemSchema).min(1).max(20).optional()
});

/**
 * Tourist: Get My Itineraries Query (Pagination + Status)
 */
const listItinerariesQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  status: z.enum(['Draft', 'Confirmed', 'Completed', 'Cancelled']).optional(),
});

/**
 * Admin: Get All Itineraries Query
 */
const adminListQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  status: z.enum(['Draft', 'Confirmed', 'Completed', 'Cancelled']).optional(),
  isFeatured: z.enum(['true', 'false']).transform(v => v === 'true').optional(),
  createdByRole: z.enum(['Tourist', 'Admin']).optional(),
});

/**
 * Admin: Get Itinerary By ID (params)
 */
const adminItineraryParamsSchema = z.object({
  id: objectIdSchema,
});

/**
 * Public: Discover Itineraries Query
 */
const discoverQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  tags: z.string().optional(),
  isFeatured: z.enum(['true', 'false']).transform(v => v === 'true').optional(),
});

module.exports = {
  createItinerarySchema,
  updateItinerarySchema,
  createFeaturedItinerarySchema,
  updateFeaturedSchema,
  listItinerariesQuerySchema,
  adminListQuerySchema,
  adminItineraryParamsSchema,
  discoverQuerySchema
};
