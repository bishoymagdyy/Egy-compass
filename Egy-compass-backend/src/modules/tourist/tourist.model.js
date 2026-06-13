const mongoose = require('mongoose');

const touristProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  travelPreferences: {
    type: [String],
    default: []
  },

}, { timestamps: true });

const TouristProfile = mongoose.model('TouristProfile', touristProfileSchema);
module.exports = TouristProfile;
