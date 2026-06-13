/**
 * Reusable Pagination Helper for Mongoose Models
 * @param {Object} model - The Mongoose Model to query
 * @param {Object} query - The filter criteria (defaults to all)
 * @param {Object} options - Pagination options (page, limit, sort, populate)
 */
const paginate = async (model, query = {}, options = {}) => {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const sort = options.sort || { createdAt: -1 };
  const populate = options.populate || '';

  const skip = (page - 1) * limit;

  const [results, total] = await Promise.all([
    model.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate(populate),
    model.countDocuments(query)
  ]);

  return {
    results,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

module.exports = paginate;
