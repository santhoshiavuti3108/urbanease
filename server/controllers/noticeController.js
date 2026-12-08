const Notice = require('../models/Notice');
const User = require('../models/User');

// GET /api/notices
const getNotices = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }

    const notices = await Notice.find(filter)
      .populate('postedBy', 'name flatNumber role')
      .sort({ isPinned: -1, createdAt: -1 });

    return res.json({ notices });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch notices.' });
  }
};

// POST /api/notices (Admin only)
const createNotice = async (req, res) => {
  try {
    const {
      title,
      content,
      category,
      isPinned,
      attachmentUrl,
      attachmentLabel,
      notifyAlertSent,
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Notice title and content are required.' });
    }

    const approvedCount = await User.countDocuments({ status: 'approved' });

    const notice = await Notice.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'General',
      isPinned: Boolean(isPinned),
      attachmentUrl: attachmentUrl ? attachmentUrl.trim() : '',
      attachmentLabel: attachmentLabel ? attachmentLabel.trim() : '',
      notifyAlertSent: notifyAlertSent !== false,
      notifiedFlatsCount: notifyAlertSent !== false ? approvedCount : 0,
      postedBy: req.user._id,
    });

    const populated = await Notice.findById(notice._id).populate('postedBy', 'name flatNumber role');
    return res.status(201).json({
      message: 'Notice published successfully.',
      notice: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to post notice.' });
  }
};

// DELETE /api/notices/:id (Admin only)
const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found.' });
    }
    return res.json({ message: 'Notice deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete notice.' });
  }
};

module.exports = {
  getNotices,
  createNotice,
  deleteNotice,
};
