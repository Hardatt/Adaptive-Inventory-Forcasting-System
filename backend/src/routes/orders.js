const express = require('express');
const router = express.Router();

const { autoCreateOrders, receiveOrder, cancelOrder, getOrders } = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

router.use(authenticate);

router.get('/', getOrders);
router.post('/auto', requireRole('ADMIN'), autoCreateOrders);
router.put('/:id/receive', requireRole('ADMIN'), receiveOrder);
router.put('/:id/cancel', requireRole('ADMIN'), cancelOrder);

module.exports = router;
