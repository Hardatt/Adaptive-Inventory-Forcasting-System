const express = require('express');
const router = express.Router();

const { getLogs } = require('../controllers/logController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

router.use(authenticate);

// ADMIN only — logs are sensitive
router.get('/', requireRole('ADMIN'), getLogs);

module.exports = router;
