const { body } = require('express-validator');

const recordSaleRules = [
  body('product_id').isInt({ min: 1 }).withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('sale_date').isDate().withMessage('Valid sale date (YYYY-MM-DD) is required'),
];

module.exports = { recordSaleRules };
