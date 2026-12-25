const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: String,
    education: {
      type: String,
      enum: ['10th', '12th', 'graduate', 'post_graduate', 'other'],
    },
    studentType: {
      type: String,
      enum: ['fresher', 'dropper', 'working_professional', 'student'],
    },
    city: String,
    interestedCourse: String, // Course name they clicked from
    interestedCourseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    message: String,

    // Admin workflow
    status: {
      type: String,
      enum: ['new', 'contacted', 'admitted', 'not_interested'],
      default: 'new',
    },
    adminNotes: String,
    contactedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);
