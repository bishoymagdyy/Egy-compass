const Itinerary = require('../itinerary.model');
const ApiError = require('../../../utils/ApiError');
const { resolveId } = require('../../../utils/resolveId');

const discoverPublicItineraries = async (query) => {
  const { page = 1, limit = 10, tags, tag, isFeatured, search } = query;
  const filter = { isPublic: true };

  const tagsQuery = tags || tag;
  if (tagsQuery) {
    const tagsArray = tagsQuery.split(',').map(t => t.trim());
    filter.tags = { $in: tagsArray };
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { 'translations.localizedTitle': { $regex: search, $options: 'i' } }
    ];
  }
  
  if (isFeatured !== undefined) {
    filter.isFeatured = isFeatured === 'true' || isFeatured === true;
  }

  const skip = (page - 1) * limit;

  const [itineraries, total] = await Promise.all([
    Itinerary.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('items.landmarkId', 'name heroImageUrl ticketPrice location translations')
      .populate('createdBy', 'name')
      .lean(),
    Itinerary.countDocuments(filter)
  ]);

  return {
    results: itineraries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    }
  };
};

const cloneItinerary = async (itineraryId, touristId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const source = await Itinerary.findById(itineraryId).lean();
  
  if (!source) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (!source.isPublic && source.createdBy.toString() !== touristId.toString()) {
    throw new ApiError(403, 'This itinerary is private and cannot be cloned', 'ERR_THIS_ITINERARY_IS_PRIVATE_AND_CANNOT_BE_CLONED');
  }

  // Optional: Add analytics tracking here in the future.

  const clonedItems = source.items.map(item => ({
    landmarkId: item.landmarkId,
    visitOrder: item.visitOrder,
    durationMinutes: item.durationMinutes,
    specialRequests: item.specialRequests,
    estimatedPrice: item.estimatedPrice,
    date: null,
    time: null,
    guideId: null,
    bookingId: null,
  }));

  const getLocalizedCopyPrefix = (lang) => {
    if (lang === 'AR') return 'نسخة من ';
    if (lang === 'FR') return 'Copie de ';
    return 'Copy of ';
  };

  const clonedTranslations = source.translations?.map(t => ({
    languageCode: t.languageCode,
    localizedTitle: t.localizedTitle ? `${getLocalizedCopyPrefix(t.languageCode)}${t.localizedTitle}` : undefined,
    localizedDescription: t.localizedDescription
  })) || [];

  const clonedItinerary = await Itinerary.create({
    createdBy: touristId,
    createdByRole: 'Tourist',
    title: `Copy of ${source.title}`,
    description: source.description,
    translations: clonedTranslations,
    tags: source.tags,
    coverImageUrl: source.coverImageUrl,
    items: clonedItems,
    status: 'Draft',
    isPublic: false,
    isFeatured: false,
  });

  return clonedItinerary;
};

const togglePublic = async (itineraryId, touristId) => {
  itineraryId = await resolveId(Itinerary, itineraryId);

  const itinerary = await Itinerary.findById(itineraryId);
  
  if (!itinerary) throw new ApiError(404, 'Itinerary not found', 'ERR_ITINERARY_NOT_FOUND');
  if (itinerary.createdBy.toString() !== touristId.toString()) {
    throw new ApiError(403, 'Not authorized', 'ERR_NOT_AUTHORIZED');
  }
  if (itinerary.status !== 'Confirmed') {
    throw new ApiError(400, 'Only Confirmed itineraries can be made public', 'ERR_ONLY_CONFIRMED_ITINERARIES_CAN_BE_MADE_PUBLIC');
  }

  itinerary.isPublic = !itinerary.isPublic;
  await itinerary.save();
  return itinerary;
};

module.exports = {
  discoverPublicItineraries,
  cloneItinerary,
  togglePublic
};
