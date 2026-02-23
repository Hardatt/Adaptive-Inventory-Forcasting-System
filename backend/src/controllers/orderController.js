const orderService = require('../services/orderService');

const autoCreateOrders = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const result = await orderService.autoCreateOrders(io);
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

const receiveOrder = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const order = await orderService.receiveOrder(req.params.id, io);
    res.json({ success: true, message: 'Order received. Stock updated.', data: { order } });
  } catch (err) {
    next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const order = await orderService.cancelOrder(req.params.id);
    res.json({ success: true, message: 'Order cancelled.', data: { order } });
  } catch (err) {
    next(err);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { status, productId } = req.query;
    const orders = await orderService.getOrders({ status, productId });
    res.json({ success: true, data: { orders } });
  } catch (err) {
    next(err);
  }
};

module.exports = { autoCreateOrders, receiveOrder, cancelOrder, getOrders };
