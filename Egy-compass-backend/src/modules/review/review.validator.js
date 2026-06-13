const { z } = require('zod');

exports.createReviewSchema = z.object({
  targetId: z.string().trim().min(1, 'Invalid Target ID format'),
  targetType: z.enum(['Guide', 'Landmark'], {
    required_error: 'Target type is required',
    invalid_type_error: "Target type must be 'Guide' or 'Landmark'"
  }),
  ratingScore: z.number().min(1).max(5),
  comment: z.string().min(3).max(1000).optional()
});

exports.queryReviewSchema = z.object({
  page: z.string().regex(/^\d+$/).optional().transform(Number),
  limit: z.string().regex(/^\d+$/).optional().transform(Number),
  sort: z.enum(['newest', 'top', 'lowest']).optional().default('newest')
});

exports.flagReviewSchema = z.object({
  reason: z.string().min(5, 'Please provide a valid reason').max(300)
});

exports.queryAdminReviewSchema = z.object({
  page: z.string().regex(/^\d+$/).optional().transform(Number),
  limit: z.string().regex(/^\d+$/).optional().transform(Number),
  targetType: z.enum(['Guide', 'Landmark']).optional(),
  isFlagged: z.enum(['true', 'false']).optional().transform(v => v === 'true'),
  isApproved: z.enum(['true', 'false']).optional().transform(v => v === 'true'),
  sort: z.enum(['newest', 'top', 'lowest']).optional().default('newest')
});
