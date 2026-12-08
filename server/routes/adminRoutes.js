const express = require('express');
const {
  getAllResidents,
  updateResidentStatus,
  generateMonthlyBills,
  getAdminKPIs,
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, requireAdmin);
router.get('/residents', getAllResidents);
router.patch('/residents/:id/status', updateResidentStatus);
router.post('/bills/generate', generateMonthlyBills);
router.get('/kpis', getAdminKPIs);

module.exports = router;
