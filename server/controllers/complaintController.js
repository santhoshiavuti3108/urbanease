const Complaint = require('../models/Complaint');

// GET /api/complaints
const getComplaints = async (req, res) => {
  try {
    const { status, category, scope } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (scope === 'mine') {
      filter.flatNumber = req.user.flatNumber;
    }

    const complaints = await Complaint.find(filter)
      .populate('raisedBy', 'name flatNumber block phone email')
      .sort({ createdAt: -1 });

    return res.json({ complaints });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch complaints.' });
  }
};

// POST /api/complaints
const createComplaint = async (req, res) => {
  try {
    const { title, category, description, imageUrl } = req.body;
    if (!title || !category || !description) {
      return res.status(400).json({ message: 'Title, category, and description are required.' });
    }

    const complaint = await Complaint.create({
      title: title.trim(),
      category,
      description: description.trim(),
      imageUrl: imageUrl ? imageUrl.trim() : '',
      flatNumber: req.user.flatNumber,
      block: req.user.block,
      raisedBy: req.user._id,
      status: 'Open',
    });

    const populated = await Complaint.findById(complaint._id).populate(
      'raisedBy',
      'name flatNumber block phone email'
    );

    return res.status(201).json({
      message: 'Complaint registered successfully.',
      complaint: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to raise complaint.' });
  }
};

// PUT /api/complaints/:id/admin
const updateComplaintByAdmin = async (req, res) => {
  try {
    const { status, assignedStaff, adminNotes } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (status && ['Open', 'In Progress', 'Resolved'].includes(status)) {
      complaint.status = status;
      if (status === 'Resolved' && !complaint.resolvedAt) {
        complaint.resolvedAt = new Date();
      } else if (status !== 'Resolved') {
        complaint.resolvedAt = null;
      }
    }

    if (typeof assignedStaff === 'string') {
      complaint.assignedStaff = assignedStaff.trim();
    }
    if (typeof adminNotes === 'string') {
      complaint.adminNotes = adminNotes.trim();
    }

    await complaint.save();
    const populated = await Complaint.findById(complaint._id).populate(
      'raisedBy',
      'name flatNumber block phone email'
    );

    return res.json({
      message: 'Complaint status and assignment updated.',
      complaint: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update complaint.' });
  }
};

// POST /api/complaints/:id/feedback
const submitComplaintFeedback = async (req, res) => {
  try {
    const { rating, feedbackComment } = req.body;
    const numericRating = Number(rating);

    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Please provide a star rating between 1 and 5.' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (complaint.status !== 'Resolved') {
      return res
        .status(400)
        .json({ message: 'Feedback can only be submitted after a complaint is Resolved.' });
    }

    if (
      complaint.flatNumber !== req.user.flatNumber &&
      complaint.raisedBy.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: 'Only the resident from the reporting flat can rate this resolution.' });
    }

    complaint.rating = numericRating;
    complaint.feedbackComment = feedbackComment ? feedbackComment.trim() : '';
    await complaint.save();

    const populated = await Complaint.findById(complaint._id).populate(
      'raisedBy',
      'name flatNumber block phone email'
    );

    return res.json({
      message: 'Thank you for your feedback!',
      complaint: populated,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to submit feedback.' });
  }
};

module.exports = {
  getComplaints,
  createComplaint,
  updateComplaintByAdmin,
  submitComplaintFeedback,
};
