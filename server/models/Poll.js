const mongoose = require('mongoose');

const pollOptionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    votesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: true }
);

const voteRecordSchema = new mongoose.Schema(
  {
    flatNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    optionIndex: {
      type: Number,
      required: true,
    },
    votedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const pollSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Poll title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Poll description is required'],
      trim: true,
    },
    options: {
      type: [pollOptionSchema],
      validate: {
        validator: (val) => Array.isArray(val) && val.length >= 2,
        message: 'A poll must have at least 2 options',
      },
    },
    closingDate: {
      type: Date,
      required: [true, 'Closing date is required'],
    },
    isClosed: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    votedFlats: {
      type: [String],
      default: [],
    },
    votes: {
      type: [voteRecordSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Poll', pollSchema);
