const { sequelize, Product, Forecast, Sale } = require('../models');
const { createError } = require('../middleware/error');
const { literal } = require('sequelize');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: parseInt(process.env.CACHE_TTL || '300', 10) });

const createProduct = async (data) => {
  const product = await Product.create(data);
  cache.del('all_products');
  return product;
};

const getAllProducts = async () => {
  const cached = cache.get('all_products');
  if (cached) return cached;

  const products = await Product.findAll({
    order: [['created_at', 'DESC']],
  });

  cache.set('all_products', products);
  return products;
};

const getProductById = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) throw createError(404, 'Product not found.');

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

const updateProduct = async (id, data) => {
  const product = await Product.findByPk(id);
  if (!product) throw createError(404, 'Product not found.');
  await product.update(data);
  cache.del('all_products');
  return product;
};

const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) throw createError(404, 'Product not found.');
  await product.destroy();
  cache.del('all_products');
};

const getLowStockProducts = async () => {
  return Product.findAll({
    where: literal('`current_stock` < `reorder_threshold`'),
    order: [['current_stock', 'ASC']],
  });
};

const clearProductCache = () => cache.del('all_products');

module.exports = {
  createProduct, getAllProducts, getProductById,
  updateProduct, deleteProduct, getLowStockProducts,
  clearProductCache,
};
