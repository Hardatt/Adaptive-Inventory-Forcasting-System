const salesService = require('../services/salesService');

const recordSale = async (req, res, next) => {
  try {
    const io = req.app.get('io');
    const result = await salesService.recordSale(req.body, io);
    res.status(201).json({ success: true, message: 'Sale recorded.', data: result });
  } catch (err) {
    next(err);
  }
};

const getSales = async (req, res, next) => {
  try {
    const { productId, start, end, limit, offset } = req.query;
    const result = await salesService.getSales({ productId, start, end, limit, offset });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getSalesSummary = async (req, res, next) => {
  try {
    const summary = await salesService.getSalesSummary();
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
};

module.exports = { recordSale, getSales, getSalesSummary };
