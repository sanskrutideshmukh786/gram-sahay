const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    budgetEntry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BudgetEntry',
      required: true,
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      enum: ['Roads', 'Water', 'Electricity', 'Sanitation', 'Education', 'Health', 'Other'],
      required: [true, 'Category is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than 0'],
    },
    vendor: { type: String, trim: true },
    date: { type: Date, required: [true, 'Date is required'] },
    linkedGrievance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Grievance',
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);