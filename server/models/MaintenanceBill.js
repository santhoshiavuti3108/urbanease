const mongoose = require('mongoose');

const maintenanceBillSchema = new mongoose.Schema(
  {
    flatNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    block: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    residentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    residentName: {
      type: String,
      required: true,
      trim: true,
    },
    billingMonth: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    billingYear: {
      type: Number,
      required: true,
    },
    billingLabel: {
      type: String,
      required: true,
      trim: true,
    },
    baseMaintenance: {
      type: Number,
      required: true,
      min: 0,
    },
    commonAmenities: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    lateFeePerDay: {
      type: Number,
      default: 25,
      min: 0,
    },
    lateFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['Unpaid', 'Overdue', 'Paid'],
      default: 'Unpaid',
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    transactionId: {
      type: String,
      default: '',
      trim: true,
    },
    receiptNumber: {
      type: String,
      default: '',
      trim: true,
    },
    paymentMethod: {
      type: String,
      default: '',
      trim: true,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

maintenanceBillSchema.index({ flatNumber: 1, billingMonth: 1, billingYear: 1 }, { unique: true });

module.exports = mongoose.model('MaintenanceBill', maintenanceBillSchema);
