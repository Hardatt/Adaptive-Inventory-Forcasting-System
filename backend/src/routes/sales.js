const express = require('express');
const router = express.Router();

const { recordSale, getSales, getSalesSummary } = require('../controllers/salesController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { recordSaleRules } = require('../validators/salesValidator');

router.use(authenticate);

router.post('/', recordSaleRules, validate, recordSale);
router.get('/', getSales);
router.get('/summary', getSalesSummary);

module.exports = router;
