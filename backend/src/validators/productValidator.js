const { body, param } = require('express-validator');

const createProductRules = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('category').optional().trim(),
  body('current_stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('reorder_threshold').optional().isInt({ min: 0 }).withMessage('Reorder threshold must be a non-negative integer'),
  body('lead_time_days').optional().isInt({ min: 1 }).withMessage('Lead time must be at least 1 day'),
];

const updateProductRules = [
  param('id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('name').optional().trim().notEmpty(),
  body('current_stock').optional().isInt({ min: 0 }),
  body('reorder_threshold').optional().isInt({ min: 0 }),
  body('lead_time_days').optional().isInt({ min: 1 }),
];

module.exports = { createProductRules, updateProductRules };
