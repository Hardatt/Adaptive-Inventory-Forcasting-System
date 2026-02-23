const express = require('express');
const router = express.Router();

const { register, login, logout, getProfile, listUsers, updateUserRole } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const validate = require('../middleware/validate');
const { registerRules, loginRules, updateRoleRules } = require('../validators/authValidator');

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', authenticate, logout);
router.get('/profile', authenticate, getProfile);

// ADMIN only
router.get('/users', authenticate, requireRole('ADMIN'), listUsers);
router.put('/users/:id/role', authenticate, requireRole('ADMIN'), updateRoleRules, validate, updateUserRole);

module.exports = router;
