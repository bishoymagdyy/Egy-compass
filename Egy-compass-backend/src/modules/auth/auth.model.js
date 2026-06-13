const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email:        { type: String, unique: true, lowercase: true, required: true },
  firstName:    { type: String, required: true, trim: true },
  lastName:     { type: String, required: true, trim: true },
  passwordHash: { type: String, select: false }, // Optional for OAuth
  authProvider: { type: String, enum: ['Local', 'Google'], default: 'Local' },
  googleId:     { type: String, unique: true, sparse: true },
  languagePref: { type: String, enum: ['EN','AR','FR'], default: 'EN' },
  role:         { type: String, enum: ['Tourist','Guide','Admin'], required: true },
  profileImage: { type: String },
  phoneNumber:  { type: String },
  isActive:     { type: Boolean, default: true },      
  isSuspended:  { type: Boolean, default: false },
  emailVerified:{ type: Boolean, default: false },
  lastLoginAt:  Date,
  tokenVersion: { type: Number, default: 0 }, // kept selectable — used for session invalidation checks
  // Sensitive token fields — excluded from all normal queries to prevent leaking in populated docs
  emailVerificationToken:   { type: String, select: false },
  emailVerificationExpires: { type: Date,   select: false },
  passwordResetToken:       { type: String, select: false },
  passwordResetExpires:     { type: Date,   select: false },
}, { timestamps: true });

// indexes
userSchema.index({ role: 1 });

const User = mongoose.model('User', userSchema);
module.exports = User;
