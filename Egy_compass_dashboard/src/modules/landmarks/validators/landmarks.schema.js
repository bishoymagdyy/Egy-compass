import { z } from 'zod';

/**
 * Landmark Validation Schemas
 * Mirrored from backend landmark.validator.js
 */

export const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  country: z.string().min(1, 'Country is required').default('Egypt'),
});

export const translationSchema = z.object({
  languageCode: z.enum(['EN', 'AR', 'FR']),
  localizedName: z.string().trim().optional().default(''),
  localizedDescription: z.string().trim().optional().default(''),
}).refine((data) => {
  const hasAny = Boolean(data.localizedName || data.localizedDescription);
  if (!hasAny) return true;
  return Boolean(data.localizedName && data.localizedDescription);
}, {
  message: 'Complete both localized name and description for a translation entry',
  path: ['localizedDescription'],
});



export const landmarkSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(150),
  heroImageUrl: z.string().url('Hero image must be a valid URL').optional().or(z.literal('')),
  galleryUrls: z.array(z.string().url()).max(10).optional().default([]),
  location: locationSchema,
  tags: z.array(z.string().trim().toLowerCase()).max(20).optional().default([]),
  openingHours: z.string().max(200).optional(),
  ticketPrice: z.coerce.number().min(0, 'Ticket price cannot be negative').default(0),
  translations: z.array(translationSchema).optional().default([]),
});

export const listLandmarksQuerySchema = z.object({
  city: z.string().optional(),
  tag: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  sort: z.enum(['name', 'ticketPrice', 'averageRating', 'createdAt']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  search: z.string().max(100).optional(),
  showInactive: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional().default(false),
});

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(0.1).max(500).default(10),
});
