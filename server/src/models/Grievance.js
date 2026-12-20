const mongoose = require('mongoose');

const remarkSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    official: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const grievanceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: ['Water', 'Roads', 'Electricity', 'Sanitation', 'Other'],
      required: [true, 'Category is required'],
    },
    ward: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Submitted', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Submitted',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    remarks: [remarkSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Grievance', grievanceSchema);