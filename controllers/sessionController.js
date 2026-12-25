const Session = require('../models/Session');
const { cloudinary } = require('../config/cloudinary');

// @desc    Get all sessions for a course
// @route   GET /api/sessions/course/:courseId
// @access  Private
const getCourseSessions = async (req, res) => {
  const sessions = await Session.find({ course: req.params.courseId })
    .sort({ scheduledAt: 1 })
    .lean();

  // Attach live status
  const now = new Date();
  const enriched = sessions.map((s) => {
    const start = new Date(s.scheduledAt);
    const end = new Date(start.getTime() + s.durationMinutes * 60000);
    return {
      ...s,
      isLive: now >= start && now <= end,
      isPast: now > end,
      isUpcoming: now < start,
    };
  });

  res.json(enriched);
};

// @desc    Get upcoming sessions across all courses (student dashboard)
// @route   GET /api/sessions/upcoming
// @access  Private
const getUpcomingSessions = async (req, res) => {
  let courseIds;

  if (req.user.role === 'admin') {
    // Admin sees all upcoming sessions
    const sessions = await Session.find({
      scheduledAt: { $gte: new Date() },
      status: { $in: ['scheduled', 'live'] },
    })
      .populate('course', 'title')
      .sort({ scheduledAt: 1 })
      .limit(10)
      .lean();
    return res.json(sessions);
  }

  // Student sees only sessions for their enrolled courses
  courseIds = req.user.enrolledCourses;
  const sessions = await Session.find({
    course: { $in: courseIds },
    scheduledAt: { $gte: new Date() },
    status: { $in: ['scheduled', 'live'] },
  })
    .populate('course', 'title')
    .sort({ scheduledAt: 1 })
    .limit(10)
    .lean();

  res.json(sessions);
};

// @desc    Create session (schedule a class)
// @route   POST /api/sessions
// @access  Admin
const createSession = async (req, res) => {
  const {
    title,
    description,
    course,
    sectionTitle,
    scheduledAt,
    durationMinutes,
    meetingLink,
    meetingPlatform,
  } = req.body;

  const session = await Session.create({
    title,
    description,
    course,
    sectionTitle,
    scheduledAt,
    durationMinutes: durationMinutes || 60,
    meetingLink,
    meetingPlatform: meetingPlatform || 'google_meet',
    createdBy: req.user._id,
  });

  const populated = await session.populate('course', 'title');
  res.status(201).json(populated);
};

// @desc    Update session (change link, time, status)
// @route   PUT /api/sessions/:id
// @access  Admin
const updateSession = async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) return res.status(404).json({ message: 'Session not found' });

  const fields = ['title', 'description', 'scheduledAt', 'durationMinutes', 'meetingLink', 'meetingPlatform', 'status', 'sectionTitle'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) session[f] = req.body[f];
  });

  await session.save();
  res.json(session);
};

// @desc    Upload class recording to a session
// @route   PUT /api/sessions/:id/recording
// @access  Admin
const uploadRecording = async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) return res.status(404).json({ message: 'Session not found' });

  if (!req.file) return res.status(400).json({ message: 'No video file uploaded' });

  // Delete old recording
  if (session.recordingPublicId) {
    await cloudinary.uploader.destroy(session.recordingPublicId, { resource_type: 'video' });
  }

  session.recordingUrl = req.file.path;
  session.recordingPublicId = req.file.filename;
  session.recordingUploadedAt = new Date();
  session.status = 'completed';

  await session.save();
  res.json({ message: 'Recording uploaded successfully', recordingUrl: session.recordingUrl });
};

// @desc    Delete session
// @route   DELETE /api/sessions/:id
// @access  Admin
const deleteSession = async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) return res.status(404).json({ message: 'Session not found' });

  if (session.recordingPublicId) {
    await cloudinary.uploader.destroy(session.recordingPublicId, { resource_type: 'video' });
  }

  await session.deleteOne();
  res.json({ message: 'Session deleted' });
};

module.exports = {
  getCourseSessions,
  getUpcomingSessions,
  createSession,
  updateSession,
  uploadRecording,
  deleteSession,
};
