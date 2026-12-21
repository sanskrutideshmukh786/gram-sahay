const express = require('express');
const { body } = require('express-validator');
const { createExpense, getExpenses } = require('../controllers/expenseController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// public: anyone can see where the money was spent
router.get('/', getExpenses);

router.post(
  '/',
  protect,
  authorize('official'),
  [
    body('budgetEntry').notEmpty().withMessage('Budget entry is required'),
    body('purpose').trim().notEmpty().withMessage('Purpose is required'),
    body('category')
      .isIn(['Roads', 'Water', 'Electricity', 'Sanitation', 'Education', 'Health', 'Other'])
      .withMessage('Invalid expense category'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
    body('date').isISO8601().withMessage('A valid date is required'),
  ],
  validate,
  createExpense
);

module.exports = router;