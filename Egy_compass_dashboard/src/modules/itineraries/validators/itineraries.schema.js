import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format");
const parseCommaList = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    return val
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const itineraryItemSchema = z.object({
  landmarkId: objectIdSchema,
  visitOrder: z.coerce
    .number()
    .int("Visit order must be at least 1")
    .min(1, "Visit order must be at least 1"),
  durationMinutes: z.coerce
    .number()
    .int("Duration must be an integer")
    .min(30, "Duration must be at least 30 minutes")
    .max(600, "Duration cannot exceed 600 minutes")
    .optional(),
  specialRequests: z
    .string()
    .trim()
    .max(300, "Special requests cannot exceed 300 characters")
    .optional()
    .or(z.literal("")),
});

export const createItinerarySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title cannot exceed 100 characters"),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  coverImageUrl: z.union([z.string().url(), z.literal(""), z.undefined()]).optional(),
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedTitle: z.string().optional().or(z.literal("")),
    localizedDescription: z.string().optional().or(z.literal(""))
  })).optional(),
  items: z
    .array(itineraryItemSchema)
    .min(1, "At least one itinerary stop is required")
    .max(20, "You can only add up to 20 itinerary stops")
    .refine(
      (items) => new Set(items.map((item) => item.visitOrder)).size === items.length,
      "Visit order values must be unique"
    ),
});

export const updateItinerarySchema = createItinerarySchema.partial();

export const itineraryFilterSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
  status: z.enum(["Draft", "Confirmed", "Completed", "Cancelled"]).optional(),
  isFeatured: z.boolean().optional(),
  createdByRole: z.enum(["Tourist", "Admin"]).optional(),
});
