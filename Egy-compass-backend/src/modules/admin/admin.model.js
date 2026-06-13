const mongoose = require('mongoose');

const adminProfileSchema = new mongoose.Schema({
  userId:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:               { type: String, required: true },
  permissionsLevel:   { type: String, enum: ['Super', 'Editor', 'Viewer'], default: 'Viewer' },
  department:         String,
}, { timestamps: true });

const AdminProfile = mongoose.model('AdminProfile', adminProfileSchema);
module.exports = AdminProfile;
