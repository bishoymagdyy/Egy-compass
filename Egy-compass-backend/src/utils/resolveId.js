const mongoose = require('mongoose');
const ApiError = require('./ApiError');

/**
 * Resolves a slug or ObjectId string to an actual ObjectId string.
 * @param {mongoose.Model} Model - The Mongoose model to query
 * @param {string} id - The slug or ObjectId to resolve
 * @returns {Promise<string|null>} - The resolved string ObjectId, or null if falsy
 */
const resolveId = async (Model, id) => {
  if (!id) return null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    return id.toString();
  }
  // Try to resolve as slug
  const doc = await Model.findOne({ slug: id }).select('_id');
  if (!doc) {
    throw new ApiError(404, `${Model.modelName} not found`, 'ERR_RESOURCE_NOT_FOUND', { resource: Model.modelName });
  }
  return doc._id.toString();
};

/**
 * Helper to resolve an array of IDs/slugs.
 */
const resolveIds = async (Model, ids) => {
  if (!ids || !Array.isArray(ids)) return ids;
  return Promise.all(ids.map(id => resolveId(Model, id)));
};

module.exports = { resolveId, resolveIds };
