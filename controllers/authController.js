const User = require('../models/User');
const { generateToken } = require('../middleware/authMiddleware');

// @desc    Login user (admin or student)
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Please provide username and password' });
  }

  // Find user by username, include password field
  const user = await User.findOne({ username }).select('+password').populate('enrolledCourses', 'title thumbnail');

  if (!user) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  if (!user.isActive) {
    return res.status(401).json({ message: 'Account deactivated. Please contact admin.' });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  res.json({
    _id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    enrolledCourses: user.enrolledCourses,
    token: generateToken(user._id),
  });
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).populate('enrolledCourses', 'title thumbnail description');
  res.json(user);
};

module.exports = { login, getMe };
