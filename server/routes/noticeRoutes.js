const express = require('express');
const { getNotices, createNotice, deleteNotice } = require('../controllers/noticeController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getNotices);
router.post('/', requireAdmin, createNotice);
router.delete('/:id', requireAdmin, deleteNotice);

module.exports = router;
