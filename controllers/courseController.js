const Course = require('../models/Course');
const { cloudinary, uploadImage } = require('../config/cloudinary');

// @desc    Get all courses (public - just title, thumbnail, description)
// @route   GET /api/courses/public
// @access  Public
const getPublicCourses = async (req, res) => {
  const courses = await Course.find({ isPublished: true })
    .select('title description thumbnail category level timeline')
    .lean();
  res.json(courses);
};

// @desc    Get all courses (admin sees everything)
// @route   GET /api/courses
// @access  Admin
const getAllCourses = async (req, res) => {
  const courses = await Course.find()
    .populate('createdBy', 'name')
    .lean();
  res.json(courses);
};

// @desc    Get single course full detail
// @route   GET /api/courses/:id
// @access  Private (student must be enrolled, admin always)
const getCourse = async (req, res) => {
  const course = await Course.findById(req.params.id).populate('createdBy', 'name');

  if (!course) {
    return res.status(404).json({ message: 'Course not found' });
  }

  // If student, check they are enrolled
  if (req.user.role === 'student') {
    const isEnrolled = req.user.enrolledCourses.some(
      (c) => c.toString() === course._id.toString()
    );
    if (!isEnrolled) {
      return res.status(403).json({ message: 'You do not have access to this course' });
    }
  }

  res.json(course);
};

// @desc    Create course
// @route   POST /api/courses
// @access  Admin
const createCourse = async (req, res) => {
  const { title, description, category, level, startDate, endDate, durationMonths } = req.body;

  const course = await Course.create({
    title,
    description,
    category,
    level,
    timeline: { startDate, endDate, durationMonths },
    createdBy: req.user._id,
    thumbnail: req.file ? req.file.path : '',
    thumbnailPublicId: req.file ? req.file.filename : '',
  });

  res.status(201).json(course);
};

// @desc    Update course basic info
// @route   PUT /api/courses/:id
// @access  Admin
const updateCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const { title, description, category, level, isPublished, startDate, endDate, durationMonths } = req.body;

  if (title) course.title = title;
  if (description) course.description = description;
  if (category) course.category = category;
  if (level) course.level = level;
  if (isPublished !== undefined) course.isPublished = isPublished;
  if (startDate || endDate || durationMonths) {
    course.timeline = { startDate, endDate, durationMonths };
  }

  // Update thumbnail if new image uploaded
  if (req.file) {
    if (course.thumbnailPublicId) {
      await cloudinary.uploader.destroy(course.thumbnailPublicId);
    }
    course.thumbnail = req.file.path;
    course.thumbnailPublicId = req.file.filename;
  }

  await course.save();
  res.json(course);
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Admin
const deleteCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  if (course.thumbnailPublicId) {
    await cloudinary.uploader.destroy(course.thumbnailPublicId);
  }

  await course.deleteOne();
  res.json({ message: 'Course deleted' });
};

// ─── SECTION MANAGEMENT ───────────────────────────────────────────

// @desc    Add section to course
// @route   POST /api/courses/:id/sections
// @access  Admin
const addSection = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const { title, description } = req.body;
  const order = course.sections.length;

  course.sections.push({ title, description, order, lessons: [] });
  await course.save();

  res.status(201).json(course);
};

// @desc    Update section
// @route   PUT /api/courses/:id/sections/:sectionId
// @access  Admin
const updateSection = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });

  const { title, description } = req.body;
  if (title) section.title = title;
  if (description) section.description = description;

  await course.save();
  res.json(course);
};

// @desc    Delete section
// @route   DELETE /api/courses/:id/sections/:sectionId
// @access  Admin
const deleteSection = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  course.sections.pull(req.params.sectionId);
  await course.save();
  res.json({ message: 'Section deleted' });
};

// ─── LESSON MANAGEMENT ────────────────────────────────────────────

// @desc    Add lesson to section
// @route   POST /api/courses/:id/sections/:sectionId/lessons
// @access  Admin
const addLesson = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });

  const { title, description, content, resources, homework } = req.body;
  const order = section.lessons.length;

  section.lessons.push({
    title,
    description,
    content,
    resources: resources ? JSON.parse(resources) : [],
    homework: homework ? JSON.parse(homework) : [],
    order,
  });

  await course.save();
  res.status(201).json(course);
};

// @desc    Update lesson
// @route   PUT /api/courses/:id/sections/:sectionId/lessons/:lessonId
// @access  Admin
const updateLesson = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });

  const lesson = section.lessons.id(req.params.lessonId);
  if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

  const { title, description, content, resources, homework, isPublished } = req.body;

  if (title) lesson.title = title;
  if (description) lesson.description = description;
  if (content) lesson.content = content;
  if (resources) lesson.resources = JSON.parse(resources);
  if (homework) lesson.homework = JSON.parse(homework);
  if (isPublished !== undefined) lesson.isPublished = isPublished;

  await course.save();
  res.json(course);
};

// @desc    Upload recording to a lesson
// @route   PUT /api/courses/:id/sections/:sectionId/lessons/:lessonId/recording
// @access  Admin
const uploadLessonRecording = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });

  const lesson = section.lessons.id(req.params.lessonId);
  if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

  if (!req.file) return res.status(400).json({ message: 'No video file uploaded' });

  // Delete old recording if exists
  if (lesson.videoPublicId) {
    await cloudinary.uploader.destroy(lesson.videoPublicId, { resource_type: 'video' });
  }

  lesson.videoUrl = req.file.path;
  lesson.videoPublicId = req.file.filename;

  await course.save();
  res.json({ message: 'Recording uploaded', videoUrl: lesson.videoUrl });
};

// @desc    Delete lesson
// @route   DELETE /api/courses/:id/sections/:sectionId/lessons/:lessonId
// @access  Admin
const deleteLesson = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });

  const lesson = section.lessons.id(req.params.lessonId);
  if (lesson && lesson.videoPublicId) {
    await cloudinary.uploader.destroy(lesson.videoPublicId, { resource_type: 'video' });
  }

  section.lessons.pull(req.params.lessonId);
  await course.save();
  res.json({ message: 'Lesson deleted' });
};

module.exports = {
  getPublicCourses,
  getAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  addSection,
  updateSection,
  deleteSection,
  addLesson,
  updateLesson,
  uploadLessonRecording,
  deleteLesson,
};

// @desc    Toggle lesson completed status (admin marks lesson as done)
// @route   PUT /api/courses/:id/sections/:sectionId/lessons/:lessonId/complete
// @access  Admin
const toggleLessonComplete = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });
  const lesson = section.lessons.id(req.params.lessonId);
  if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

  lesson.isCompleted = !lesson.isCompleted;
  lesson.completedAt = lesson.isCompleted ? new Date() : undefined;
  await course.save();
  res.json({ isCompleted: lesson.isCompleted, completedAt: lesson.completedAt });
};

// @desc    Upload brochure PDF for a course (shown on public course detail)
// @route   PUT /api/courses/:id/brochure
// @access  Admin
const uploadBrochure = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  if (course.brochurePublicId) {
    await cloudinary.uploader.destroy(course.brochurePublicId, { resource_type: 'raw' });
  }
  course.brochureUrl = req.file.path;
  course.brochurePublicId = req.file.filename;
  await course.save();
  res.json({ brochureUrl: course.brochureUrl });
};

module.exports.toggleLessonComplete = toggleLessonComplete;
module.exports.uploadBrochure = uploadBrochure;

// @desc    Get single course public detail (no auth - for landing page)
// @route   GET /api/courses/public/:id
// @access  Public
const getPublicCourse = async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, isPublished: true })
    .select('title description thumbnail category level timeline sections brochureUrl')
    .lean();
  if (!course) return res.status(404).json({ message: 'Course not found' });

  // Strip private lesson content - only show titles for public preview
  if (course.sections) {
    course.sections = course.sections.map((s) => ({
      _id: s._id,
      title: s.title,
      description: s.description,
      lessonCount: s.lessons.length,
      lessons: s.lessons.map((l) => ({
        _id: l._id,
        title: l.title,
        description: l.description,
        isCompleted: l.isCompleted,
      })),
    }));
  }
  res.json(course);
};

module.exports.getPublicCourse = getPublicCourse;

// ─── STUDY MATERIALS ───────────────────────────────────────────────

// @desc    Add a study material (PDF/doc) to a course
// @route   POST /api/courses/:id/materials
// @access  Admin
const addStudyMaterial = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const { title, description } = req.body;
  if (!title) return res.status(400).json({ message: 'Title is required' });

  const ext = (req.file.originalname.split('.').pop() || 'pdf').toLowerCase();
  const fileType = ['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(ext) ? ext : 'other';

  const order = course.studyMaterials.length;

  course.studyMaterials.push({
    title,
    description,
    fileUrl: req.file.path,
    filePublicId: req.file.filename,
    fileType,
    order,
  });

  await course.save();
  res.status(201).json(course);
};

// @desc    Update study material (title/description/reorder)
// @route   PUT /api/courses/:id/materials/:materialId
// @access  Admin
const updateStudyMaterial = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const material = course.studyMaterials.id(req.params.materialId);
  if (!material) return res.status(404).json({ message: 'Material not found' });

  const { title, description, order } = req.body;
  if (title !== undefined) material.title = title;
  if (description !== undefined) material.description = description;
  if (order !== undefined) material.order = Number(order);

  // Replace file if a new one is uploaded
  if (req.file) {
    if (material.filePublicId) {
      await cloudinary.uploader.destroy(material.filePublicId, { resource_type: 'raw' });
    }
    const ext = (req.file.originalname.split('.').pop() || 'pdf').toLowerCase();
    material.fileType = ['pdf', 'doc', 'docx', 'ppt', 'pptx'].includes(ext) ? ext : 'other';
    material.fileUrl = req.file.path;
    material.filePublicId = req.file.filename;
  }

  await course.save();
  res.json(course);
};

// @desc    Reorder study materials (bulk - pass array of {id, order})
// @route   PUT /api/courses/:id/materials/reorder
// @access  Admin
const reorderStudyMaterials = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const { order } = req.body; // [{ id, order }]
  if (!Array.isArray(order)) return res.status(400).json({ message: 'order must be an array' });

  order.forEach(({ id, order: pos }) => {
    const material = course.studyMaterials.id(id);
    if (material) material.order = pos;
  });

  await course.save();
  res.json(course);
};

// @desc    Delete study material
// @route   DELETE /api/courses/:id/materials/:materialId
// @access  Admin
const deleteStudyMaterial = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const material = course.studyMaterials.id(req.params.materialId);
  if (material?.filePublicId) {
    await cloudinary.uploader.destroy(material.filePublicId, { resource_type: 'raw' });
  }

  course.studyMaterials.pull(req.params.materialId);
  await course.save();
  res.json({ message: 'Material deleted', studyMaterials: course.studyMaterials });
};

module.exports.addStudyMaterial = addStudyMaterial;
module.exports.updateStudyMaterial = updateStudyMaterial;
module.exports.reorderStudyMaterials = reorderStudyMaterials;
module.exports.deleteStudyMaterial = deleteStudyMaterial;
