const mongoose = require('mongoose');
const slugify = require('slugify');

const landmarkSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  /**
   * Canonical English description. The localize() utility overwrites this
   * at read-time with the user's preferred locale from translations[].
   * Ensures non-empty description even when no translation entry exists.
   */
  description: { type: String, default: '' },
  heroImageUrl: String,
  galleryUrls: [String],
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  location: {
    lat: Number,
    lng: Number,
    address: String,
    city: String,
    country: String,
  },
  tags: [String],
  openingHours: String,
  ticketPrice: { type: Number, required: true, default: 0 },
  isActive: { type: Boolean, default: true },
  translations: [{
    languageCode: { type: String, enum: ['EN', 'AR', 'FR'] },
    localizedName: String,
    localizedDescription: String,
    localizedOpeningHours: String,
  }],

  dailyCapacity: { type: Number, required: true, default: 50 },
  closedDates: [Date],
  capacityOverrides: [{
    date: { type: Date, required: true },
    capacity: { type: Number, required: true },
  }],
  minAdvanceDays: { type: Number, default: 0 },
  maxAdvanceDays: { type: Number, default: 30 },
  bookingVersion: { type: Number, default: 0 },
  defaultDurationMinutes: { type: Number, default: 120 },
}, { timestamps: true });

landmarkSchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

landmarkSchema.index({ city: 1, country: 1 });
landmarkSchema.index({ isActive: 1 });

landmarkSchema.index(
  {
    name: 'text',
    'location.city': 'text',
    tags: 'text',
    'translations.localizedName': 'text'
  },
  {
    weights: { name: 10, 'translations.localizedName': 10, 'location.city': 5, tags: 3 },
    name: "TextIndex"
  }
);

const Landmark = mongoose.model('Landmark', landmarkSchema);
module.exports = Landmark;
