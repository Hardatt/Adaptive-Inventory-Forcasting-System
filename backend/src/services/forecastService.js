const { Op, fn, col, literal } = require('sequelize');
const { Sale, Forecast, Product } = require('../models');
const { createError } = require('../middleware/error');

const N = parseInt(process.env.FORECAST_MOVING_AVG_DAYS || '7', 10);

/**
 * Compute moving average forecast for a product.
 * Uses the last N days of sales data.
 */
const computeForecast = async (productId, windowDays = N) => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - windowDays);

  const sales = await Sale.findAll({
    where: {
      product_id: productId,
      sale_date: { [Op.gte]: cutoff },
    },
    order: [['sale_date', 'ASC']],
  });

  if (sales.length === 0) return 0;

  const totalQty = sales.reduce((sum, s) => sum + s.quantity, 0);
  const avgDailySales = totalQty / windowDays;

  return Math.round(avgDailySales * 100) / 100;
};

/**
 * Recalculate and store forecast after a sale.
 */
const recalculateForecast = async (productId) => {
  const forecastValue = await computeForecast(productId);

  const today = new Date();
  const endDate = new Date();
  endDate.setDate(today.getDate() + N);

  const forecast = await Forecast.create({
    product_id: productId,
    forecast_value: forecastValue,
    date_range_start: today.toISOString().split('T')[0],
    date_range_end: endDate.toISOString().split('T')[0],
  });

  return forecast;
};

/**
 * Get all forecasts filtered by date range and optional productId.
 */
const getForecasts = async ({ start, end, productId }) => {
  const where = {};

  if (start && end) {
    where.date_range_start = { [Op.gte]: start };
    where.date_range_end = { [Op.lte]: end };
  } else if (start) {
    where.date_range_start = { [Op.gte]: start };
  } else if (end) {
    where.date_range_end = { [Op.lte]: end };
  }

  if (productId) {
    where.product_id = productId;
  }

  return Forecast.findAll({
    where,
    include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'category'] }],
    order: [['created_at', 'DESC']],
  });
};

/**
 * Get latest forecast for each product.
 */
const getLatestForecasts = async () => {
  const products = await Product.findAll();
  const results = [];

  for (const product of products) {
    const latest = await Forecast.findOne({
      where: { product_id: product.id },
      order: [['created_at', 'DESC']],
    });

    results.push({
      product: { id: product.id, name: product.name, category: product.category },
      forecast: latest || null,
      current_stock: product.current_stock,
      reorder_threshold: product.reorder_threshold,
    });
  }

  return results;
};

module.exports = { computeForecast, recalculateForecast, getForecasts, getLatestForecasts };
