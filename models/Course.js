const mongoose = require('mongoose');

const homeworkSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['text', 'mcq', 'link'], default: 'text' },
  options: [String],
  correctOption: Number,
});

// ✅ NEW: Study material (PDF / doc) uploaded by admin, shown serially per course
const studyMaterialSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  fileUrl: { type: String, required: true },
  filePublicId: String,
  fileType: { type: String, enum: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'other'], default: 'pdf' },
  order: { type: Number, default: 0 },
  uploadedAt: { type: Date, default: Date.now },
});

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  content: String,
  videoUrl: String,
  videoPublicId: String,
  resources: [
    {
      title: String,
      url: String,
      type: { type: String, enum: ['pdf', 'link', 'doc', 'other'], default: 'link' },
    },
  ],
  homework: [homeworkSchema],
  order: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  // ✅ NEW: Admin marks lesson as completed
  isCompleted: { type: Boolean, default: false },
  completedAt: Date,
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  lessons: [lessonSchema],
  order: { type: Number, default: 0 },
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    thumbnail: String,
    thumbnailPublicId: String,
    category: String,
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    sections: [sectionSchema],
    // ✅ NEW: Course-wide study materials (PDFs/docs), shown serially to enrolled students
    studyMaterials: [studyMaterialSchema],
    // ✅ NEW: PDF brochure uploaded by admin for public view
    brochureUrl: String,
    brochurePublicId: String,
    timeline: {
      startDate: Date,
      endDate: Date,
      durationMonths: Number,
    },
    isPublished: { type: Boolean, default: false },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
