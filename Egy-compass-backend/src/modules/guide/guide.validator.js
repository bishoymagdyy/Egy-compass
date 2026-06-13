const { z } = require('zod');

const applyGuideSchema = z.object({
  bio: z.string().min(50, { message: 'Bio should be at least 50 characters long' }),
  languagesSpoken: z.array(z.string()).min(1, { message: 'Please list at least one language you speak' }),
  hourlyRate: z.number().positive({ message: 'Hourly rate must be a positive number' }),
  availableCities: z.array(z.string()).min(1, { message: 'Please list at least one city you operate in' }),
  licenseInfo: z.string().optional(), // Metadata about the license if available
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedBio: z.string().min(50).optional().or(z.literal(''))
  })).optional(),
});

const updateScheduleSchema = z.object({
  workDays: z.array(z.number().int().min(0).max(6)).min(1, 'Please select at least one work day'),
  shiftStart: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid shift start time (HH:MM)'),
  shiftEnd: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid shift end time (HH:MM)'),
  timezone: z.string().min(1, 'Timezone is required'),
});

const updateProfileSchema = z.object({
  bio: z.string().min(50).optional(),
  translations: z.array(z.object({
    languageCode: z.enum(['EN', 'AR', 'FR']),
    localizedBio: z.string().min(50).optional().or(z.literal(''))
  })).optional()
});

module.exports = {
  applyGuideSchema,
  updateScheduleSchema,
  updateProfileSchema,
};
