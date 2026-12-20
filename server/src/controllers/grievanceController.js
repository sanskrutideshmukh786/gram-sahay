const mongoose = require('mongoose');
const Grievance = require('../models/Grievance');

const STATUSES = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

// POST /api/grievances  (citizen)
const createGrievance = async (req, res) => {
  const { title, description, category, ward } = req.body;
  const grievance = await Grievance.create({
    title,
    description,
    category,
    ward: ward || req.user.ward,
    createdBy: req.user._id,
  });
  res.status(201).json(grievance);
};

// GET /api/grievances/mine  (citizen)
const getMyGrievances = async (req, res) => {
  const grievances = await Grievance.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
  res.json(grievances);
};

// GET /api/grievances  (official) ?status=&category=&ward=
const getAllGrievances = async (req, res) => {
  const filter = {};
  ['status', 'category', 'ward'].forEach((key) => {
    if (typeof req.query[key] === 'string' && req.query[key]) {
      filter[key] = req.query[key];
    }
  });

  const grievances = await Grievance.find(filter)
    .populate('createdBy', 'name email ward')
    .sort({ createdAt: -1 });
  res.json(grievances);
};

// GET /api/grievances/:id  (owner or official)
const getGrievanceById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error('Invalid grievance id');
  }

  const grievance = await Grievance.findById(req.params.id)
    .populate('createdBy', 'name email ward')
    .populate('remarks.official', 'name');

  if (!grievance) {
    res.status(404);
    throw new Error('Grievance not found');
  }

  const isOwner = grievance.createdBy._id.equals(req.user._id);
  if (req.user.role !== 'official' && !isOwner) {
    res.status(403);
    throw new Error('You can only view your own grievances');
  }

  res.json(grievance);
};

// PATCH /api/grievances/:id/status  (official)
const updateStatus = async (req, res) => {
  const { status, remark } = req.body;

  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error('Invalid grievance id');
  }
  if (!STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${STATUSES.join(', ')}`);
  }
  if (status === 'Rejected' && !(remark && remark.trim())) {
    res.status(400);
    throw new Error('A remark is required when rejecting a grievance');
  }

  const grievance = await Grievance.findById(req.params.id);
  if (!grievance) {
    res.status(404);
    throw new Error('Grievance not found');
  }

  grievance.status = status;
  if (remark && remark.trim()) {
    grievance.remarks.push({ text: remark.trim(), official: req.user._id });
  }
  await grievance.save();

  res.json(grievance);
};

// GET /api/grievances/stats  (official)
const getStats = async (req, res) => {
  const [byStatus, byCategory, total] = await Promise.all([
    Grievance.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Grievance.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Grievance.countDocuments(),
  ]);

  res.json({ total, byStatus, byCategory });
};

module.exports = {
  createGrievance,
  getMyGrievances,
  getAllGrievances,
  getGrievanceById,
  updateStatus,
  getStats,
};