const User = require('../models/User');

// @desc    Get all students
// @route   GET /api/users/students
// @access  Admin
const getStudents = async (req, res) => {
  const students = await User.find({ role: 'student' })
    .populate('enrolledCourses', 'title')
    .lean();
  res.json(students);
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Admin
const getUser = async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate('enrolledCourses', 'title thumbnail');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

// @desc    Create student account (admin only - no self-signup)
// @route   POST /api/users/students
// @access  Admin
const createStudent = async (req, res) => {
  const { name, username, password, email, phone, city, notes, enrolledCourses } = req.body;

  if (!name || !username || !password) {
    return res.status(400).json({ message: 'Name, username, and password are required' });
  }

  const userExists = await User.findOne({ username });
  if (userExists) {
    return res.status(400).json({ message: 'Username already taken' });
  }

  const user = await User.create({
    name,
    username,
    password,
    email,
    phone,
    city,
    notes,
    role: 'student',
    enrolledCourses: enrolledCourses || [],
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    enrolledCourses: user.enrolledCourses,
  });
};

// @desc    Update student (name, email, active status, enrolled courses)
// @route   PUT /api/users/:id
// @access  Admin
const updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { name, email, phone, city, notes, isActive, enrolledCourses, password } = req.body;

  if (name) user.name = name;
  if (email) user.email = email;
  if (phone) user.phone = phone;
  if (city) user.city = city;
  if (notes) user.notes = notes;
  if (isActive !== undefined) user.isActive = isActive;
  if (enrolledCourses) user.enrolledCourses = enrolledCourses;
  if (password) user.password = password; // Will be hashed by pre-save hook

  await user.save();
  const updated = await User.findById(user._id).populate('enrolledCourses', 'title');
  res.json(updated);
};

// @desc    Enroll / remove student from course
// @route   PUT /api/users/:id/enroll
// @access  Admin
const updateEnrollment = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { courseId, action } = req.body; // action: 'add' or 'remove'

  if (action === 'add') {
    if (!user.enrolledCourses.includes(courseId)) {
      user.enrolledCourses.push(courseId);
    }
  } else if (action === 'remove') {
    user.enrolledCourses = user.enrolledCourses.filter(
      (c) => c.toString() !== courseId
    );
  }

  await user.save();
  const updated = await User.findById(user._id).populate('enrolledCourses', 'title thumbnail');
  res.json(updated);
};

// @desc    Delete student
// @route   DELETE /api/users/:id
// @access  Admin
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete admin' });

  await user.deleteOne();
  res.json({ message: 'Student deleted' });
};

// @desc    Create admin account
// @route   POST /api/users/admins
// @access  Admin
const createAdmin = async (req, res) => {
  const { name, username, password, email } = req.body;

  if (!name || !username || !password) {
    return res.status(400).json({ message: 'Name, username, and password are required' });
  }

  const userExists = await User.findOne({ username });
  if (userExists) return res.status(400).json({ message: 'Username already taken' });

  const admin = await User.create({ name, username, password, email, role: 'admin' });

  res.status(201).json({
    _id: admin._id,
    name: admin.name,
    username: admin.username,
    role: admin.role,
  });
};

module.exports = {
  getStudents,
  getUser,
  createStudent,
  updateUser,
  updateEnrollment,
  deleteUser,
  createAdmin,
};
