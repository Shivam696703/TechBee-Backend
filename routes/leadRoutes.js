const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { submitLead, getLeads, updateLead, deleteLead } = require('../controllers/leadController');

router.post('/', submitLead);                          // Public - submit form
router.get('/', protect, adminOnly, getLeads);         // Admin - see all leads
router.put('/:id', protect, adminOnly, updateLead);    // Admin - update status
router.delete('/:id', protect, adminOnly, deleteLead); // Admin - delete

module.exports = router;
