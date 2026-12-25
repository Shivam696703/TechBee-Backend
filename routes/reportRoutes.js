const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { sendReport, downloadReport } = require('../controllers/reportController');

router.post('/send', protect, adminOnly, sendReport);
router.get('/download', protect, adminOnly, downloadReport);

module.exports = router;
