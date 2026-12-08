const express = require('express');
const {
  getBills,
  payMaintenanceBill,
  getExpenses,
  createExpense,
  deleteExpense,
  getFinancialTransparencySummary,
} = require('../controllers/financeController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/summary', getFinancialTransparencySummary);
router.get('/bills', getBills);
router.post('/bills/:id/pay', payMaintenanceBill);
router.get('/expenses', getExpenses);
router.post('/expenses', requireAdmin, createExpense);
router.delete('/expenses/:id', requireAdmin, deleteExpense);

module.exports = router;
