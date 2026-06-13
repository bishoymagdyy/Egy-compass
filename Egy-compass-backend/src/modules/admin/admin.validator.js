const { z } = require('zod');

const rejectGuideSchema = z.object({
  reason: z.string().min(10, 'Reason for rejection must be at least 10 characters long'),
});

const assignLandmarksSchema = z.object({
  landmarkIds: z.array(z.string().min(1, 'Invalid Landmark ID')).optional(),
  assignAll: z.boolean().optional(),
  removeAll: z.boolean().optional(),
}).refine(data => data.landmarkIds || data.assignAll !== undefined || data.removeAll !== undefined, {
  message: "Either landmarkIds, assignAll, or removeAll must be provided",
  path: ['landmarkIds']
});

const userQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional()
});

const userParamsSchema = z.object({
  userId: z.string().min(1, 'Invalid User ID')
});

module.exports = {
  rejectGuideSchema,
  assignLandmarksSchema,
  userQuerySchema,
  userParamsSchema,
};
