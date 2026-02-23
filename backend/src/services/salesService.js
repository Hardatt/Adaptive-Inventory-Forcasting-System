const { Sale, Product } = require('../models');
const { createError } = require('../middleware/error');
const { recalculateForecast } = require('./forecastService');

/**
 * Record a new sale.
 * - Validates stock availability
 * - Deducts from current_stock
 * - Triggers forecast recalculation
 */
const recordSale = async ({ product_id, quantity, sale_date }, io) => {
  const product = await Product.findByPk(product_id);
  if (!product) throw createError(404, 'Product not found.');

  if (product.current_stock < quantity) {
    throw createError(400, `Insufficient stock. Available: ${product.current_stock}, Requested: ${quantity}.`);
  }

  const sale = await Sale.create({ product_id, quantity, sale_date });

  // Deduct stock
  product.current_stock -= quantity;
  await product.save();

  // Recalculate forecast asynchronously
  const forecast = await recalculateForecast(product_id);

  // Real-time broadcast
  if (io) {
    io.emit('stock_updated', {
      product_id,
      current_stock: product.current_stock,
      reorder_threshold: product.reorder_threshold,
    });
    io.emit('forecast_updated', { product_id, forecast });
  }

  return { sale, forecast, product };
};

/**
 * Get all sales with optional filters.
 */
const getSales = async ({ productId, start, end, limit = 100, offset = 0 }) => {
  const { Op } = require('sequelize');
  const where = {};

  if (productId) where.product_id = productId;

  if (start || end) {
    where.sale_date = {};
    if (start) where.sale_date[Op.gte] = start;
    if (end) where.sale_date[Op.lte] = end;
  }

  const { count, rows } = await Sale.findAndCountAll({
    where,
    include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'category'] }],
    order: [['sale_date', 'DESC']],
    limit: parseInt(limit, 10),
    offset: parseInt(offset, 10),
  });

  return { total: count, sales: rows };
};

/**
 * Get sales summary stats.
 */
const getSalesSummary = async () => {
  const { fn, col } = require('sequelize');

  const total = await Sale.sum('quantity');
  const count = await Sale.count();

  return { totalQuantitySold: total || 0, totalTransactions: count };
};

module.exports = { recordSale, getSales, getSalesSummary };
