const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },

    // ✅ Session now belongs to a specific section
    sectionId: { type: String }, // section._id (stored as string for simplicity)
    sectionTitle: String,

    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },

    meetingLink: String,
    meetingPlatform: {
      type: String,
      enum: ['google_meet', 'zoom', 'teams', 'other'],
      default: 'google_meet',
    },

    recordingUrl: String,
    recordingPublicId: String,
    recordingUploadedAt: Date,

    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);
