const { z } = require('zod');

const updatePreferencesSchema = z.object({
  travelPreferences: z.array(z.string()).optional(),
});

module.exports = {
  updatePreferencesSchema,
};
