const mongoose = require('mongoose');

const placedStudentSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    company: { type: String, required: true },
    role: String,
    package: String,
    city: String,
    review: String,
    rating: { type: Number, min: 1, max: 5, default: 5 },
    photo: String,
    photoPublicId: String,
    companyLogo: String,
    companyLogoPublicId: String,
    // NEW: Custom designed banner/poster (e.g. from Canva) - if set, shown instead of the generated card
    bannerImage: String,
    bannerImagePublicId: String,
    course: String,
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlacedStudent', placedStudentSchema);
