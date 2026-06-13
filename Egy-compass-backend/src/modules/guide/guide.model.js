const mongoose = require('mongoose');
const slugify = require('slugify');

const tourGuideProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  licenseInfo: String,
  licenseStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  languagesSpoken: [String],
  hourlyRate: { type: Number, required: true },
  assignedLandmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Landmark' }],
  availableCities: [String],
  bio: String,
  translations: [{
    languageCode: { type: String, enum: ['EN', 'AR', 'FR'] },
    localizedBio: String,
  }],
  isAvailable: { type: Boolean, default: true },
  workDays: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
  shiftStart: { type: String, default: '09:00' },
  shiftEnd: { type: String, default: '17:00' },
  timezone: { type: String, default: 'Africa/Cairo' },
  totalEarnings: { type: Number, default: 0 },
}, { timestamps: true });

tourGuideProfileSchema.pre('save', async function () {
  if (this.isModified('name')) {
    // Append last 4 of user ID to handle guides with common identical names
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + this.userId.toString().slice(-4);
  }
});

const TourGuideProfile = mongoose.model('TourGuideProfile', tourGuideProfileSchema);
module.exports = TourGuideProfile;
