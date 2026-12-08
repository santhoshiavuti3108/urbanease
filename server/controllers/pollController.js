const Poll = require('../models/Poll');

const formatPollForUser = (pollDoc, userFlat) => {
  const poll = pollDoc.toObject ? pollDoc.toObject() : { ...pollDoc };
  const now = new Date();
  const effectiveClosed = Boolean(poll.isClosed || new Date(poll.closingDate) <= now);
  const totalVotes = (poll.options || []).reduce((sum, opt) => sum + (opt.votesCount || 0), 0);
  const userVote = (poll.votes || []).find((v) => v.flatNumber === userFlat);

  return {
    _id: poll._id,
    title: poll.title,
    description: poll.description,
    options: (poll.options || []).map((opt, idx) => ({
      _id: opt._id,
      text: opt.text,
      votesCount: opt.votesCount,
      percentage: totalVotes > 0 ? Math.round((opt.votesCount / totalVotes) * 100) : 0,
      index: idx,
    })),
    closingDate: poll.closingDate,
    isClosed: effectiveClosed,
    totalVotes,
    votedFlatsCount: (poll.votedFlats || []).length,
    hasUserFlatVoted: (poll.votedFlats || []).includes(userFlat),
    userFlatOptionIndex: userVote ? userVote.optionIndex : null,
    createdBy: poll.createdBy,
    createdAt: poll.createdAt,
  };
};

// GET /api/polls
const getPolls = async (req, res) => {
  try {
    const polls = await Poll.find()
      .populate('createdBy', 'name flatNumber')
      .sort({ createdAt: -1 });

    const formatted = polls.map((p) => formatPollForUser(p, req.user.flatNumber));
    return res.json({ polls: formatted });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch polls.' });
  }
};

// POST /api/polls (Admin only)
const createPoll = async (req, res) => {
  try {
    const { title, description, options, closingDate } = req.body;
    if (!title || !description || !closingDate || !Array.isArray(options)) {
      return res.status(400).json({ message: 'Title, description, options, and closing date are required.' });
    }

    const cleanOptions = options
      .map((o) => (typeof o === 'string' ? o.trim() : (o?.text || '').trim()))
      .filter(Boolean);

    if (cleanOptions.length < 2) {
      return res.status(400).json({ message: 'Please provide at least 2 valid poll options.' });
    }

    const closing = new Date(closingDate);
    if (Number.isNaN(closing.getTime()) || closing <= new Date()) {
      return res.status(400).json({ message: 'Closing date must be a valid future date.' });
    }

    const poll = await Poll.create({
      title: title.trim(),
      description: description.trim(),
      options: cleanOptions.map((text) => ({ text, votesCount: 0 })),
      closingDate: closing,
      isClosed: false,
      createdBy: req.user._id,
      votedFlats: [],
      votes: [],
    });

    const populated = await Poll.findById(poll._id).populate('createdBy', 'name flatNumber');
    return res.status(201).json({
      message: 'Poll created successfully.',
      poll: formatPollForUser(populated, req.user.flatNumber),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create poll.' });
  }
};

// POST /api/polls/:id/vote
const castVote = async (req, res) => {
  try {
    const optionIndex = Number(req.body.optionIndex);
    if (Number.isNaN(optionIndex) || optionIndex < 0) {
      return res.status(400).json({ message: 'A valid option index is required.' });
    }

    const existingPoll = await Poll.findById(req.params.id);
    if (!existingPoll) {
      return res.status(404).json({ message: 'Poll not found.' });
    }

    if (existingPoll.isClosed || new Date(existingPoll.closingDate) <= new Date()) {
      return res.status(400).json({ message: 'This poll is closed and no longer accepts votes.' });
    }

    if (optionIndex >= existingPoll.options.length) {
      return res.status(400).json({ message: 'Selected option does not exist.' });
    }

    const flatNumber = req.user.flatNumber.toUpperCase();

    // Atomic check & update enforcing strict 1-vote-per-flat in MongoDB
    const updatedPoll = await Poll.findOneAndUpdate(
      {
        _id: req.params.id,
        isClosed: false,
        closingDate: { $gt: new Date() },
        votedFlats: { $ne: flatNumber },
      },
      {
        $push: {
          votedFlats: flatNumber,
          votes: {
            flatNumber,
            userId: req.user._id,
            optionIndex,
            votedAt: new Date(),
          },
        },
        $inc: { [`options.${optionIndex}.votesCount`]: 1 },
      },
      { new: true }
    ).populate('createdBy', 'name flatNumber');

    if (!updatedPoll) {
      return res.status(409).json({
        message: `Flat ${flatNumber} has already cast a vote in this poll. Only one vote per flat/household is allowed.`,
      });
    }

    return res.json({
      message: `Vote recorded successfully for Flat ${flatNumber}.`,
      poll: formatPollForUser(updatedPoll, flatNumber),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to submit vote.' });
  }
};

// PATCH /api/polls/:id/close (Admin only)
const closePoll = async (req, res) => {
  try {
    const poll = await Poll.findByIdAndUpdate(
      req.params.id,
      { isClosed: true },
      { new: true }
    ).populate('createdBy', 'name flatNumber');

    if (!poll) {
      return res.status(404).json({ message: 'Poll not found.' });
    }

    return res.json({
      message: 'Poll closed successfully.',
      poll: formatPollForUser(poll, req.user.flatNumber),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to close poll.' });
  }
};

module.exports = {
  getPolls,
  createPoll,
  castVote,
  closePoll,
};
