const mongoose = require('mongoose');

const reviewRatingSchema = new mongoose.Schema({
  reviewerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetId:    { type: mongoose.Schema.Types.ObjectId, required: true },
  targetType:  { type: String, enum: ['Guide','Landmark'], required: true },
  ratingScore: { type: Number, min: 1, max: 5, required: true },
  comment:     String,
  isApproved:  { type: Boolean, default: true },
  isFlagged:   { type: Boolean, default: false },
}, { timestamps: true });

// compound unique index: (reviewerId + targetId) → one review per target
reviewRatingSchema.index({ reviewerId: 1, targetId: 1 }, { unique: true });

const ReviewRating = mongoose.model('ReviewRating', reviewRatingSchema);
module.exports = ReviewRating;
