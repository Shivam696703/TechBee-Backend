const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadImage, uploadVideo, uploadDoc } = require('../config/cloudinary');
const {
  getPublicCourses, getPublicCourse, getAllCourses, getCourse, createCourse, updateCourse, deleteCourse,
  addSection, updateSection, deleteSection,
  addLesson, updateLesson, uploadLessonRecording, deleteLesson,
  toggleLessonComplete, uploadBrochure,
  addStudyMaterial, updateStudyMaterial, reorderStudyMaterials, deleteStudyMaterial,
} = require('../controllers/courseController');

// Public
router.get('/public', getPublicCourses);
router.get('/public/:id', getPublicCourse);

// Admin
router.get('/', protect, adminOnly, getAllCourses);
router.post('/', protect, adminOnly, uploadImage.single('thumbnail'), createCourse);

// Single course (student/admin)
router.get('/:id', protect, getCourse);
router.put('/:id', protect, adminOnly, uploadImage.single('thumbnail'), updateCourse);
router.delete('/:id', protect, adminOnly, deleteCourse);

// Brochure
router.put('/:id/brochure', protect, adminOnly, uploadDoc.single('brochure'), uploadBrochure);

// Sections
router.post('/:id/sections', protect, adminOnly, addSection);
router.put('/:id/sections/:sectionId', protect, adminOnly, updateSection);
router.delete('/:id/sections/:sectionId', protect, adminOnly, deleteSection);

// Lessons
router.post('/:id/sections/:sectionId/lessons', protect, adminOnly, addLesson);
router.put('/:id/sections/:sectionId/lessons/:lessonId', protect, adminOnly, updateLesson);
router.delete('/:id/sections/:sectionId/lessons/:lessonId', protect, adminOnly, deleteLesson);
router.put('/:id/sections/:sectionId/lessons/:lessonId/recording', protect, adminOnly, uploadVideo.single('recording'), uploadLessonRecording);
router.put('/:id/sections/:sectionId/lessons/:lessonId/complete', protect, adminOnly, toggleLessonComplete);

// Study Materials (PDFs / docs, course-wide, serial order)
router.post('/:id/materials', protect, adminOnly, uploadDoc.single('file'), addStudyMaterial);
router.put('/:id/materials/reorder', protect, adminOnly, reorderStudyMaterials);
router.put('/:id/materials/:materialId', protect, adminOnly, uploadDoc.single('file'), updateStudyMaterial);
router.delete('/:id/materials/:materialId', protect, adminOnly, deleteStudyMaterial);

module.exports = router;
