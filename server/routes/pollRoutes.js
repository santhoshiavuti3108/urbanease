const express = require('express');
const { getPolls, createPoll, castVote, closePoll } = require('../controllers/pollController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getPolls);
router.post('/', requireAdmin, createPoll);
router.post('/:id/vote', castVote);
router.patch('/:id/close', requireAdmin, closePoll);

module.exports = router;
