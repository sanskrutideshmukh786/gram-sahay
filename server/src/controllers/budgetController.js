const BudgetEntry = require('../models/BudgetEntry');
const Expense = require('../models/Expense');

// POST /api/budget  (official)
const createBudgetEntry = async (req, res) => {
  const { schemeName, source, amount, dateReceived } = req.body;
  const entry = await BudgetEntry.create({
    schemeName,
    source,
    amount,
    dateReceived,
    addedBy: req.user._id,
  });
  res.status(201).json(entry);
};

// GET /api/budget  (public) - each entry with spent and remaining
const getBudgetEntries = async (req, res) => {
  const [entries, spentAgg] = await Promise.all([
    BudgetEntry.find().sort({ dateReceived: -1 }).lean(),
    Expense.aggregate([{ $group: { _id: '$budgetEntry', spent: { $sum: '$amount' } } }]),
  ]);

  const spentMap = new Map(spentAgg.map((s) => [String(s._id), s.spent]));
  res.json(
    entries.map((e) => {
      const spent = spentMap.get(String(e._id)) || 0;
      return { ...e, spent, remaining: e.amount - spent };
    })
  );
};

// GET /api/budget/summary  (public)
const getSummary = async (req, res) => {
  const [received, spent, byCategory] = await Promise.all([
    BudgetEntry.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    Expense.aggregate([
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]),
  ]);

  const totalReceived = received[0]?.total || 0;
  const totalSpent = spent[0]?.total || 0;

  res.json({
    totalReceived,
    totalSpent,
    remaining: totalReceived - totalSpent,
    byCategory,
  });
};

module.exports = { createBudgetEntry, getBudgetEntries, getSummary };