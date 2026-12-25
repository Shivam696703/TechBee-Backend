const PlacedStudent = require('../models/PlacedStudent');
const { cloudinary, uploadImage } = require('../config/cloudinary');

// @desc  Get all active placed students (public)
// @route GET /api/placed
// @access Public
const getPlacedStudents = async (req, res) => {
  const students = await PlacedStudent.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
  res.json(students);
};

// @desc  Get all placed students (admin)
// @route GET /api/placed/all
// @access Admin
const getAllPlacedStudents = async (req, res) => {
  const students = await PlacedStudent.find().sort({ order: 1 });
  res.json(students);
};

// @desc  Create placed student entry
// @route POST /api/placed
// @access Admin
const createPlacedStudent = async (req, res) => {
  const { studentName, company, role, package: pkg, city, review, rating, course, order } = req.body;

  const data = { studentName, company, role, city, review, course };
  if (pkg) data.package = pkg;
  if (rating) data.rating = Number(rating);
  if (order) data.order = Number(order);

  if (req.files?.photo?.[0]) {
    data.photo = req.files.photo[0].path;
    data.photoPublicId = req.files.photo[0].filename;
  }
  if (req.files?.companyLogo?.[0]) {
    data.companyLogo = req.files.companyLogo[0].path;
    data.companyLogoPublicId = req.files.companyLogo[0].filename;
  }
  if (req.files?.bannerImage?.[0]) {
    data.bannerImage = req.files.bannerImage[0].path;
    data.bannerImagePublicId = req.files.bannerImage[0].filename;
  }

  const student = await PlacedStudent.create(data);
  res.status(201).json(student);
};

// @desc  Update placed student
// @route PUT /api/placed/:id
// @access Admin
const updatePlacedStudent = async (req, res) => {
  const student = await PlacedStudent.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Not found' });

  const fields = ['studentName', 'company', 'role', 'city', 'review', 'course', 'isActive', 'order'];
  fields.forEach((f) => { if (req.body[f] !== undefined) student[f] = req.body[f]; });
  if (req.body.package) student.package = req.body.package;
  if (req.body.rating) student.rating = Number(req.body.rating);

  if (req.files?.photo?.[0]) {
    if (student.photoPublicId) await cloudinary.uploader.destroy(student.photoPublicId);
    student.photo = req.files.photo[0].path;
    student.photoPublicId = req.files.photo[0].filename;
  }
  if (req.files?.companyLogo?.[0]) {
    if (student.companyLogoPublicId) await cloudinary.uploader.destroy(student.companyLogoPublicId);
    student.companyLogo = req.files.companyLogo[0].path;
    student.companyLogoPublicId = req.files.companyLogo[0].filename;
  }
  if (req.files?.bannerImage?.[0]) {
    if (student.bannerImagePublicId) await cloudinary.uploader.destroy(student.bannerImagePublicId);
    student.bannerImage = req.files.bannerImage[0].path;
    student.bannerImagePublicId = req.files.bannerImage[0].filename;
  }

  await student.save();
  res.json(student);
};

// @desc  Delete placed student
// @route DELETE /api/placed/:id
// @access Admin
const deletePlacedStudent = async (req, res) => {
  const student = await PlacedStudent.findById(req.params.id);
  if (!student) return res.status(404).json({ message: 'Not found' });
  if (student.photoPublicId) await cloudinary.uploader.destroy(student.photoPublicId);
  if (student.companyLogoPublicId) await cloudinary.uploader.destroy(student.companyLogoPublicId);
  if (student.bannerImagePublicId) await cloudinary.uploader.destroy(student.bannerImagePublicId);
  await student.deleteOne();
  res.json({ message: 'Deleted' });
};

module.exports = { getPlacedStudents, getAllPlacedStudents, createPlacedStudent, updatePlacedStudent, deletePlacedStudent };
