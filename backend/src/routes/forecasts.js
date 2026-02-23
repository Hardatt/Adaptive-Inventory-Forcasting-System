const express = require('express');
const router = express.Router();

const { getForecasts, getLatestForecasts, triggerForecast } = require('../controllers/forecastController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

router.use(authenticate);

router.get('/', getForecasts);
router.get('/latest', getLatestForecasts);
router.post('/trigger/:productId', requireRole('ADMIN'), triggerForecast);

module.exports = router;
