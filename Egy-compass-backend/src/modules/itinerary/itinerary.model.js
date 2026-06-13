const mongoose = require('mongoose');
const slugify = require('slugify');

// Embedded item inside itinerary documents
const itineraryItemSchema = new mongoose.Schema({
  landmarkId: { type: mongoose.Schema.Types.ObjectId, ref: 'Landmark', required: true },
  visitOrder: { type: Number, required: true },
  date: { type: Date }, // Optional for Featured dateless templates
  time: { type: String }, // "HH:MM"
  guideId: { type: mongoose.Schema.Types.ObjectId, ref: 'TourGuideProfile' },
  durationMinutes: { type: Number, default: 120 },
  specialRequests: { type: String },
  estimatedPrice: { type: Number }, // Price snapshot at planning time
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'TourBooking' }, // Populated after booking
});

const itinerarySchema = new mongoose.Schema({
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdByRole: { type: String, enum: ['Tourist', 'Admin'], required: true },

  title: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String },
  translations: [{
    languageCode: { type: String, enum: ['EN', 'AR', 'FR'] },
    localizedTitle: String,
    localizedDescription: String,
  }],
  tags: { type: [String], default: [] },
  coverImageUrl: { type: String },

  totalDays: { type: Number, default: 0 },
  totalSubtotal: { type: Number, default: 0 },
  totalDiscount: { type: Number, default: 0 },
  totalEstimatedPrice: { type: Number, default: 0 },

  status: { type: String, enum: ['Draft', 'Confirmed', 'Completed', 'Cancelled'], default: 'Draft' },
  isPublic: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false }, // Admin-only premium flag

  items: [itineraryItemSchema]
}, { timestamps: true });

// Pre-save hook for slug and computed fields
itinerarySchema.pre('save', async function () {
  if (this.isModified('title')) {
    const randomStr = Math.random().toString(36).substring(2, 6);
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + randomStr;
  }

  // Compute total days (count unique dates, ignoring nulls for templates)
  if (this.items && this.items.length > 0) {
    const uniqueDates = new Set();
    this.items.forEach(item => {
      if (item.date) {
        uniqueDates.add(item.date.toISOString().split('T')[0]);
      }
    });
    this.totalDays = uniqueDates.size > 0 ? uniqueDates.size : 1; // Default to 1 day for dateless templates

    // Compute Subtotal First
    this.totalSubtotal = this.items.reduce((sum, item) => sum + (item.estimatedPrice || 0), 0);

    // Compute Package Discount
    let discountPercent = 0;
    if (this.items.length >= 2) {
      const step = parseFloat(process.env.ITINERARY_DISCOUNT_STEP) || 0.05;
      const maxCap = parseFloat(process.env.ITINERARY_MAX_DISCOUNT) || 0.20;
      discountPercent = Math.min((this.items.length - 1) * step, maxCap);
    }

    this.totalDiscount = this.totalSubtotal * discountPercent;

    // Final Expected Charge
    this.totalEstimatedPrice = this.totalSubtotal - this.totalDiscount;
  } else {
    this.totalDays = 0;
    this.totalSubtotal = 0;
    this.totalDiscount = 0;
    this.totalEstimatedPrice = 0;
  }
});

// Indexes for performance and sorting
itinerarySchema.index({ createdBy: 1, status: 1 });
itinerarySchema.index({ isPublic: 1, isFeatured: 1, tags: 1 }); // Public discovery feed
itinerarySchema.index({ isFeatured: 1 }); // Fast admin queries

const Itinerary = mongoose.model('Itinerary', itinerarySchema);
module.exports = Itinerary;
