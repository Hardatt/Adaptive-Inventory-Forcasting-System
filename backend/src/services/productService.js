const { sequelize, Product, Forecast, Sale } = require('../models');
const { createError } = require('../middleware/error');
const { literal } = require('sequelize');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: parseInt(process.env.CACHE_TTL || '300', 10) });

/**
 * Create a new product (ADMIN).
 */
const createProduct = async (data) => {
  const product = await Product.create(data);
  cache.del('all_products');
  return product;
};

/**
 * Get all products — plain list, no associations.
 * The Products table only shows product fields; forecast data is on the Forecasts page.
 * Keeping this query simple avoids Sequelize limit-in-include bugs.
 */
const getAllProducts = async () => {
  const cached = cache.get('all_products');
  if (cached) return cached;

  const products = await Product.findAll({
    order: [['created_at', 'DESC']],
  });

  cache.set('all_products', products);
  return products;
};

/**
 * Get a single product with its recent forecasts and sales.
 * Uses separate: true so that limit + order work correctly per Sequelize docs.
 */
const getProductById = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) throw createError(404, 'Product not found.');

  // Fetch associations in separate queries to avoid Sequelize subquery issues
  const forecasts = await Forecast.findAll({
    where: { product_id: id },
    order: [['created_at', 'DESC']],
    limit: 10,
  });

  const sales = await Sale.findAll({
    where: { product_id: id },
    order: [['sale_date', 'DESC']],
    limit: 30,
  });

  return { ...product.toJSON(), forecasts, sales };
};

/**
 * Update product (ADMIN).
 */
const updateProduct = async (id, data) => {
  const product = await Product.findByPk(id);
  if (!product) throw createError(404, 'Product not found.');
  await product.update(data);
  cache.del('all_products');
  return product;
};

/**
 * Delete product (ADMIN).
 */
const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) throw createError(404, 'Product not found.');
  await product.destroy();
  cache.del('all_products');
};

/**
 * Products where current_stock < reorder_threshold.
 */
const getLowStockProducts = async () => {
  return Product.findAll({
    where: literal('`current_stock` < `reorder_threshold`'),
    order: [['current_stock', 'ASC']],
  });
};

module.exports = {
  createProduct, getAllProducts, getProductById,
  updateProduct, deleteProduct, getLowStockProducts,
};
