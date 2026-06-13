const mongoose = require('mongoose');
const slugify = require('slugify');
const Landmark = require('./landmark.model');
const TourBooking = require('../booking/booking.model');
const ApiError = require('../../utils/ApiError');
const tfidfEngine = require('../recommendation/tfidf.util');
const { resolveId } = require('../../utils/resolveId');

// Helper to normalize to UTC Midnight
const toUtcMidnight = (dateInput) => {
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

// Helper to escape regex specials to prevent ReDoS
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');


// Cross-lingual search dictionary mapping Arabic/French terms to underlying DB English enums
const SEARCH_DICTIONARY = {
  // Arabic Cities
  'القاهرة': 'Cairo',
  'الجيزة': 'Giza',
  'الأقصر': 'Luxor',
  'أسوان': 'Aswan',
  'الإسكندرية': 'Alexandria',
  'الغردقة': 'Hurghada',
  'شرم الشيخ': 'Sharm El-Sheikh',
  // Arabic Tags
  'قديم': 'ancient',
  'معبد': 'temple',
  'فرعوني': 'pharaonic',
  'متحف': 'museum',
  'إسلامي': 'islamic',
  'قبطي': 'coptic',
  'تاريخ': 'history',
  // French Cities & Tags
  'le caire': 'Cairo',
  'gizeh': 'Giza',
  'louxor': 'Luxor',
  'assouan': 'Aswan',
  'alexandrie': 'Alexandria',
  'ancien': 'ancient',
  'musée': 'museum',
  'islamique': 'islamic',
  'copte': 'coptic',
  'histoire': 'history'
};

const createLandmark = async (data) => {
  // 1. Check for duplicate name (case-insensitive)
  const existing = await Landmark.findOne({ name: new RegExp(`^${escapeRegex(data.name)}$`, 'i') });
  if (existing) throw new ApiError(409, `A landmark named "${data.name}" already exists`, 'ERR_DUPLICATE_LANDMARK', { name: data.name });

  // 2. Deduplicate translations by languageCode (keep last)
  if (data.translations?.length) {
    const seen = new Map();
    data.translations.forEach(t => seen.set(t.languageCode, t));
    data.translations = [...seen.values()];
  }

  // 3. Create
  const landmark = await Landmark.create(data);
  return landmark;
};

const getLandmarks = async (filters = {}, userRole) => {
  const {
    city,
    tag,
    page = 1,
    limit = 10,
    sort = 'createdAt',
    order = 'desc',
    search,
    showInactive = false
  } = filters;

  const query = {};
  const isActiveOnly = showInactive === false || showInactive === 'false';

  // Tourists ONLY see active. Admins can see all if they ask.
  if (userRole !== 'Admin' || isActiveOnly) {
    query.isActive = true;
  }

  // Apply filters
  if (city) query['location.city'] = new RegExp(escapeRegex(city), 'i');
  if (tag) query.tags = tag.toLowerCase();

  // 3. Partial/Prefix search across multiple fields
  let projection = {};
  let sortObj = { [sort]: order === 'asc' ? 1 : -1 };

  if (search) {
    let finalSearch = search;

    // Cross-Lingual Interceptor: append English equivalents
    Object.entries(SEARCH_DICTIONARY).forEach(([localized, english]) => {
      if (search.toLowerCase().includes(localized.toLowerCase())) {
        finalSearch += ` ${english}`;
      }
    });

    query.$text = { $search: finalSearch };
    projection = { score: { $meta: 'textScore' } };

    // Override default sort with Text Relevance if actively searching
    if (sort === 'createdAt' || sort === 'averageRating') {
      sortObj = { score: { $meta: 'textScore' } };
    }
  }

  const skip = (page - 1) * limit;
  const [results, total] = await Promise.all([
    Landmark.find(query, projection)
      .select('+translations')
      .lean()
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
    Landmark.countDocuments(query)
  ]);

  return {
    results,
    pagination: {
      total, page, limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    }
  };
};

const getLandmarkById = async (id) => {
  const actualId = await resolveId(Landmark, id);

  const landmark = await Landmark.findOne({ _id: actualId, isActive: true }).select('+translations');
  if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');
  return landmark;
};

const getLandmarkByIdAdmin = async (id) => {
  const actualId = await resolveId(Landmark, id);

  const landmark = await Landmark.findOne({ _id: actualId }).select('+translations');
  if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');
  return landmark;
};

const updateLandmark = async (id, data) => {
  const actualId = await resolveId(Landmark, id);

  if (data.name) {
    const conflict = await Landmark.findOne({
      name: new RegExp(`^${escapeRegex(data.name)}$`, 'i'),
      _id: { $ne: actualId },
    });
    if (conflict) throw new ApiError(409, `Another landmark named "${data.name}" already exists`, 'ERR_DUPLICATE_LANDMARK', { name: data.name });
  }

  // Deduplicate translations by languageCode
  if (data.translations?.length) {
    const seen = new Map();
    data.translations.forEach(t => seen.set(t.languageCode, t));
    data.translations = [...seen.values()];
  }

  const landmark = await Landmark.findByIdAndUpdate(actualId, data, {
    new: true,
    runValidators: true,
  });

  if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');

  // Manually trigger slug regeneration if name changed
  if (data.name) {
    landmark.slug = slugify(data.name, { lower: true, strict: true });
    await landmark.save(); // Important: triggers pre-save hooks
  }

  return landmark;
};

const toggleActive = async (id) => {
  const actualId = await resolveId(Landmark, id);

  const landmark = await Landmark.findOne({ _id: actualId });
  if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');

  landmark.isActive = !landmark.isActive;
  await landmark.save();
  return landmark;
};

const deleteLandmark = async (id) => {
  const actualId = await resolveId(Landmark, id);

  const landmark = await Landmark.findOne({ _id: actualId });
  if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');

  // Soft delete
  landmark.isActive = false;
  await landmark.save();

  return { message: 'Landmark deactivated (soft-deleted) successfully' };
};

const getNearbyLandmarks = async (lat, lng, radius) => {
  const latDelta = radius / 111;
  const lngDelta = radius / (111 * Math.cos((lat * Math.PI) / 180));

  const landmarks = await Landmark.find({
    isActive: true,
    'location.lat': { $gte: lat - latDelta, $lte: lat + latDelta },
    'location.lng': { $gte: lng - lngDelta, $lte: lng + lngDelta },
  }).limit(20);

  return landmarks;
};

const restoreLandmark = async (id) => {
  const actualId = await resolveId(Landmark, id);

  const landmark = await Landmark.findOne({ _id: actualId });
  if (!landmark) throw new ApiError(404, 'Landmark not found', 'ERR_LANDMARK_NOT_FOUND');

  // Explicitly activate
  landmark.isActive = true;
  await landmark.save();

  return landmark;
};

const getAvailabilityCalendar = async (id, fromStr, toStr) => {
  const actualId = await resolveId(Landmark, id);

  // 1. Optimized Fetch
  const landmark = await Landmark.findById(actualId)
    .select('dailyCapacity closedDates capacityOverrides isActive')
    .lean();

  if (!landmark || !landmark.isActive) throw new ApiError(404, 'Landmark not found or inactive', 'ERR_LANDMARK_NOT_FOUND');

  const from = toUtcMidnight(fromStr);
  const to = toUtcMidnight(toStr);

  // 2. Aggregate Bookings
  const bookings = await TourBooking.aggregate([
    {
      $match: {
        landmarkId: new mongoose.Types.ObjectId(actualId),
        date: { $gte: from, $lte: to },
        status: { $in: ['Pending', 'Confirmed'] },
      },
    },
    {
      $group: {
        _id: '$date',
        totalBooked: { $sum: '$groupSize' },
      },
    },
  ]);

  const bookingMap = new Map(bookings.map((b) => [b._id.toISOString(), b.totalBooked]));
  const calendar = {};
  const current = new Date(from);

  // Prep useful sets (Null safety ?? [])
  const closedSet = new Set((landmark.closedDates ?? []).map(d => new Date(d).toISOString()));
  const overrideMap = new Map((landmark.capacityOverrides ?? []).map(o => [new Date(o.date).toISOString(), o.capacity]));

  while (current <= to) {
    const dateKey = current.toISOString();
    const isClosed = closedSet.has(dateKey);
    const capacity = isClosed ? 0 : (overrideMap.get(dateKey) ?? landmark.dailyCapacity);
    const booked = bookingMap.get(dateKey) || 0;
    const remaining = Math.max(0, capacity - booked);

    calendar[dateKey.split('T')[0]] = {
      booked,
      capacity,
      remaining,
      soldOut: remaining <= 0,
      closed: isClosed
    };
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return calendar;
};

const TourGuideProfile = require('../guide/guide.model');

/**
 * Get all authorized guides for a landmark
 */
const getGuidesForLandmark = async (id, query) => {
  const { page = 1, limit = 10, date } = query;

  const actualId = await resolveId(Landmark, id);

  const skip = (page - 1) * limit;

  // Find guides authorized for this landmark who are approved and available
  const filter = {
    assignedLandmarks: new mongoose.Types.ObjectId(actualId),
    licenseStatus: 'Approved',
    isAvailable: true,
  };

  // If a date is provided, filter by day of week so only guides who work that day appear
  if (date) {
    const dayOfWeek = new Date(date).getUTCDay(); // 0=Sun, 1=Mon ... 6=Sat
    filter.workDays = dayOfWeek;
  }

  const [guides, total] = await Promise.all([
    TourGuideProfile.find(filter)
      .populate('userId', 'profileImage')
      .select('name bio rating reviewCount languagesSpoken hourlyRate avatar slug shiftStart shiftEnd workDays userId')
      .skip(skip)
      .limit(limit)
      .lean(),
    TourGuideProfile.countDocuments(filter),
  ]);

  return {
    results: guides,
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

/**
 * AI-Driven Content-Based Recommender Map
 * Compiles a text corpus from Landmark descriptions and mathmatically computes Cosine Similarity.
 */
const getSimilarLandmarks = async (id, limit = 3) => {
  const actualId = await resolveId(Landmark, id);

  if (!actualId) throw new ApiError(400, 'Invalid landmark ID', 'ERR_INVALID_ID');

  // 1. Fetch entire active catalog (Except empty records)
  const allLandmarks = await Landmark.find({ isActive: true })
    .select('translations name slug ticketPrice tags location heroImageUrl averageRating')
    .lean();

  if (allLandmarks.length < 2) return [];

  // 2. Prepare Corpus
  const corpus = allLandmarks.map(l => {
    const englishDesc = (l.translations || []).find(t => t.languageCode === 'EN')?.localizedDescription || '';
    const tagString = (l.tags || []).join(' ');
    // Compile full semantic paragraph
    const textBlob = `${l.name} ${l.location?.city || ''} ${l.location?.country || ''} ${tagString} ${englishDesc}`;

    return {
      _id: l._id.toString(),
      data: l,
      tokens: tfidfEngine.tokenize(textBlob)
    };
  });

  // 3. Mathematical Vectorization
  const vectorizedCorpus = tfidfEngine.vectorize(corpus);

  // 4. Find the Target Vector
  const targetDoc = vectorizedCorpus.find(d => d._id === actualId);
  if (!targetDoc) throw new ApiError(404, 'Landmark not found to model recommendations on', 'ERR_LANDMARK_NOT_FOUND');

  // 5. Compute Cosine Similarity against all other Vectors
  const similarities = [];
  vectorizedCorpus.forEach(doc => {
    if (doc._id === actualId) return; // Skip self
    const simScore = tfidfEngine.cosineSimilarity(targetDoc.vector, doc.vector);
    similarities.push({ ...doc.data, similarityScore: simScore });
  });

  // 6. Sort by highest similarity mathematically
  similarities.sort((a, b) => b.similarityScore - a.similarityScore);

  return similarities.slice(0, limit);
};

module.exports = {
  createLandmark,
  getLandmarks,
  getLandmarkById,
  getLandmarkByIdAdmin,
  updateLandmark,
  toggleActive,
  restoreLandmark,
  deleteLandmark,
  getNearbyLandmarks,
  getAvailabilityCalendar,
  getGuidesForLandmark,
  getSimilarLandmarks,
};
