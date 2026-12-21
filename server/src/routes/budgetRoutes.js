const express = require('express');
const { body } = require('express-validator');
const { createBudgetEntry, getBudgetEntries, getSummary } = require('../controllers/budgetController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// public: anyone can see where the money came from
router.get('/', getBudgetEntries);
router.get('/summary', getSummary);

// only officials can add entries
router.post(
  '/',
  protect,
  authorize('official'),
  [
    body('schemeName').trim().notEmpty().withMessage('Scheme name is required'),
    body('source').isIn(['Central', 'State', 'Other']).withMessage('Source must be Central, State or Other'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
    body('dateReceived').isISO8601().withMessage('A valid date received is required'),
  ],
  validate,
  createBudgetEntry
);

module.exports = router;