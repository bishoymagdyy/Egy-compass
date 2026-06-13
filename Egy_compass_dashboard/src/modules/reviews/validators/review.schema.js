import { z } from 'zod';

/**
 * Zod schemas for review-related forms and validation.
 */

// Schema for flagging a review
export const flagReviewSchema = z.object({
  reason: z.string()
    .min(5, "Reason must be at least 5 characters")
    .max(300, "Reason must be under 300 characters")
});

// Schema for creating/editing a review (if we ever add it to dashboard)
export const reviewSchema = z.object({
  ratingScore: z.number().min(1).max(5),
  comment: z.string().min(3).max(1000).optional()
});
