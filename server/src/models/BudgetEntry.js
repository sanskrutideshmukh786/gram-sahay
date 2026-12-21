const mongoose = require('mongoose');

const budgetEntrySchema = new mongoose.Schema(
  {
    schemeName: {
      type: String,
      required: [true, 'Scheme name is required'],
      trim: true,
    },
    source: {
      type: String,
      enum: ['Central', 'State', 'Other'],
      required: [true, 'Source is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than 0'],
    },
    dateReceived: {
      type: Date,
      required: [true, 'Date received is required'],
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BudgetEntry', budgetEntrySchema);