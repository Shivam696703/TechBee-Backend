const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadImage } = require('../config/cloudinary');
const multer = require('multer');
const { getPlacedStudents, getAllPlacedStudents, createPlacedStudent, updatePlacedStudent, deletePlacedStudent } = require('../controllers/placedStudentController');

const uploadFields = uploadImage.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'companyLogo', maxCount: 1 },
  { name: 'bannerImage', maxCount: 1 },
]);

router.get('/', getPlacedStudents);                                     // Public
router.get('/all', protect, adminOnly, getAllPlacedStudents);           // Admin
router.post('/', protect, adminOnly, uploadFields, createPlacedStudent);
router.put('/:id', protect, adminOnly, uploadFields, updatePlacedStudent);
router.delete('/:id', protect, adminOnly, deletePlacedStudent);

module.exports = router;
