const express = require('express');
const {
  getComplaints,
  createComplaint,
  updateComplaintByAdmin,
  submitComplaintFeedback,
} = require('../controllers/complaintController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getComplaints);
router.post('/', createComplaint);
router.put('/:id/admin', requireAdmin, updateComplaintByAdmin);
router.post('/:id/feedback', submitComplaintFeedback);

module.exports = router;
