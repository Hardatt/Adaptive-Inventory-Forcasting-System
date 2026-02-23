const express = require('express');
const router = express.Router();

const { parseText } = require('../controllers/llmController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.post('/parse', parseText);

module.exports = router;
