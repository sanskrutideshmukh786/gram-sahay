const express = require('express');
const { body } = require('express-validator');
const {
  createGrievance,
  getMyGrievances,
  getAllGrievances,
  getGrievanceById,
  updateStatus,
  getStats,
} = require('../controllers/grievanceController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// every route below needs a logged-in user
router.use(protect);

router.post(
  '/',
  authorize('citizen'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category')
      .isIn(['Water', 'Roads', 'Electricity', 'Sanitation', 'Other'])
      .withMessage('Category must be Water, Roads, Electricity, Sanitation or Other'),
  ],
  validate,
  createGrievance
);

// fixed paths must come BEFORE '/:id'
router.get('/mine', authorize('citizen'), getMyGrievances);
router.get('/stats', authorize('official'), getStats);
router.get('/', authorize('official'), getAllGrievances);

router.get('/:id', getGrievanceById);
router.patch('/:id/status', authorize('official'), updateStatus);

module.exports = router;