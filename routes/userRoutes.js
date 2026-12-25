const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getStudents,
  getUser,
  createStudent,
  updateUser,
  updateEnrollment,
  deleteUser,
  createAdmin,
} = require('../controllers/userController');

// All routes are admin-only except where noted
router.get('/students', protect, adminOnly, getStudents);
router.post('/students', protect, adminOnly, createStudent);
router.post('/admins', protect, adminOnly, createAdmin);

router.get('/:id', protect, adminOnly, getUser);
router.put('/:id', protect, adminOnly, updateUser);
router.put('/:id/enroll', protect, adminOnly, updateEnrollment);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
