const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadVideo } = require('../config/cloudinary');
const {
  getCourseSessions,
  getUpcomingSessions,
  createSession,
  updateSession,
  uploadRecording,
  deleteSession,
} = require('../controllers/sessionController');

router.get('/upcoming', protect, getUpcomingSessions);
router.get('/course/:courseId', protect, getCourseSessions);

router.post('/', protect, adminOnly, createSession);
router.put('/:id', protect, adminOnly, updateSession);
router.put('/:id/recording', protect, adminOnly, uploadVideo.single('recording'), uploadRecording);
router.delete('/:id', protect, adminOnly, deleteSession);

module.exports = router;
