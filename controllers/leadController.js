const Lead = require('../models/Lead');

// @desc  Submit contact form (public)
// @route POST /api/leads
// @access Public
const submitLead = async (req, res) => {
  const { name, phone, email, education, studentType, city, interestedCourse, interestedCourseId, message } = req.body;
  if (!name || !phone) return res.status(400).json({ message: 'Name and phone are required' });

  const lead = await Lead.create({
    name, phone, email, education, studentType, city,
    interestedCourse, interestedCourseId, message,
  });
  res.status(201).json({ message: 'Enquiry submitted! We will contact you soon.', id: lead._id });
};

// @desc  Get all leads
// @route GET /api/leads
// @access Admin
const getLeads = async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const leads = await Lead.find(filter).sort({ createdAt: -1 });
  res.json(leads);
};

// @desc  Update lead status
// @route PUT /api/leads/:id
// @access Admin
const updateLead = async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ message: 'Lead not found' });

  const { status, adminNotes } = req.body;
  if (status) {
    lead.status = status;
    if (status === 'contacted' && !lead.contactedAt) lead.contactedAt = new Date();
  }
  if (adminNotes !== undefined) lead.adminNotes = adminNotes;

  await lead.save();
  res.json(lead);
};

// @desc  Delete lead
// @route DELETE /api/leads/:id
// @access Admin
const deleteLead = async (req, res) => {
  await Lead.findByIdAndDelete(req.params.id);
  res.json({ message: 'Lead deleted' });
};

module.exports = { submitLead, getLeads, updateLead, deleteLead };
