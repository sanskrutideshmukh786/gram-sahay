const mongoose = require('mongoose');
const BudgetEntry = require('../models/BudgetEntry');
const Expense = require('../models/Expense');
const Grievance = require('../models/Grievance');

// POST /api/expenses  (official)
const createExpense = async (req, res) => {
  const { budgetEntry, purpose, category, amount, vendor, date, linkedGrievance } = req.body;

  if (!mongoose.isValidObjectId(budgetEntry)) {
    res.status(400);
    throw new Error('Invalid budget entry id');
  }

  const entry = await BudgetEntry.findById(budgetEntry);
  if (!entry) {
    res.status(404);
    throw new Error('Budget entry not found');
  }

  // an expense can never exceed what is left in its budget entry
  const spentAgg = await Expense.aggregate([
    { $match: { budgetEntry: entry._id } },
    { $group: { _id: null, spent: { $sum: '$amount' } } },
  ]);
  const remaining = entry.amount - (spentAgg[0]?.spent || 0);

  if (Number(amount) > remaining) {
    res.status(400);
    throw new Error(`Expense exceeds remaining balance of Rs. ${remaining} for this scheme`);
  }

  if (linkedGrievance) {
    if (!mongoose.isValidObjectId(linkedGrievance) || !(await Grievance.exists({ _id: linkedGrievance }))) {
      res.status(400);
      throw new Error('Linked complaint was not found');
    }
  }

  const expense = await Expense.create({
    budgetEntry,
    purpose,
    category,
    amount,
    vendor,
    date,
    linkedGrievance: linkedGrievance || undefined,
    addedBy: req.user._id,
  });

  res.status(201).json(expense);
};

// GET /api/expenses  (public) ?category=&budgetEntry=
const getExpenses = async (req, res) => {
  const filter = {};
  if (typeof req.query.category === 'string' && req.query.category) {
    filter.category = req.query.category;
  }
  if (typeof req.query.budgetEntry === 'string' && mongoose.isValidObjectId(req.query.budgetEntry)) {
    filter.budgetEntry = req.query.budgetEntry;
  }

  const expenses = await Expense.find(filter)
    .populate('budgetEntry', 'schemeName source')
    .populate('linkedGrievance', 'title')
    .sort({ date: -1 });

  res.json(expenses);
};

module.exports = { createExpense, getExpenses };