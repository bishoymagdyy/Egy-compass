const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false, // Optional for actions that are system-automated or user-initiated
  },
  action: {
    type: String,
    required: true,
    enum: [
      'GUIDE_APPLIED',
      'GUIDE_APPROVED',
      'GUIDE_REJECTED',
      'GUIDE_ASSIGN_LANDMARKS',
      'GUIDE_ASSIGN_ALL_LANDMARKS',
      'GUIDE_REMOVE_LANDMARKS',
      'GUIDE_REMOVE_ALL_LANDMARKS',
      'USER_DEACTIVATED',
      'USER_SUSPENDED',
      'USER_UNSUSPENDED',
      'PASSWORD_RESET_SUCCESS',
      'EMAIL_VERIFIED',
    ],
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, { timestamps: true });

// Indexing for faster history lookups
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;
