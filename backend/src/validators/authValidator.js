const { body, param } = require('express-validator');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['ADMIN', 'USER']).withMessage('Role must be ADMIN or USER'),
];

const loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const updateRoleRules = [
  param('id').isInt({ min: 1 }).withMessage('Valid user ID is required'),
  body('role').isIn(['ADMIN', 'USER']).withMessage('Role must be ADMIN or USER'),
];

module.exports = { registerRules, loginRules, updateRoleRules };
