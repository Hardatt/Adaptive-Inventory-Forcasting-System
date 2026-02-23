const { Op } = require('sequelize');
const { Order, Product } = require('../models');
const { createError } = require('../middleware/error');
const { computeForecast } = require('./forecastService');

/**
 * Auto-create purchase orders for products below reorder threshold.
 */
const autoCreateOrders = async (io) => {
  const lowStockProducts = await Product.findAll({
    where: {
      current_stock: {
        [Op.lt]: Product.sequelize.col('reorder_threshold'),
      },
    },
  });

  if (lowStockProducts.length === 0) {
    return { message: 'All products are sufficiently stocked.', orders: [] };
  }

  const orders = [];

  for (const product of lowStockProducts) {
    // Check if a PENDING order already exists for this product
    const pendingOrder = await Order.findOne({
      where: { product_id: product.id, status: 'PENDING' },
    });

    if (pendingOrder) continue;

    const forecastValue = await computeForecast(product.id);
    const reorderQty = Math.max(
      Math.ceil(forecastValue * product.lead_time_days * 2),
      product.reorder_threshold - product.current_stock + 10
    );

    const orderDate = new Date().toISOString().split('T')[0];
    const arrivalDate = new Date();
    arrivalDate.setDate(arrivalDate.getDate() + product.lead_time_days);

    const order = await Order.create({
      product_id: product.id,
      quantity_ordered: reorderQty,
      order_date: orderDate,
      expected_arrival_date: arrivalDate.toISOString().split('T')[0],
      status: 'PENDING',
    });

    orders.push({ ...order.toJSON(), product: { id: product.id, name: product.name } });
  }

  if (io && orders.length > 0) {
    io.emit('orders_created', { count: orders.length });
  }

  return { message: `Created ${orders.length} purchase order(s).`, orders };
};

/**
 * Mark an order as received — updates product stock.
 */
const receiveOrder = async (orderId, io) => {
  const order = await Order.findByPk(orderId, {
    include: [{ model: Product, as: 'product' }],
  });

  if (!order) throw createError(404, 'Order not found.');
  if (order.status !== 'PENDING') {
    throw createError(400, `Order is already ${order.status}.`);
  }

  // Update stock
  order.product.current_stock += order.quantity_ordered;
  await order.product.save();

  // Update order status
  order.status = 'RECEIVED';
  await order.save();

  if (io) {
    io.emit('stock_updated', {
      product_id: order.product_id,
      current_stock: order.product.current_stock,
      reorder_threshold: order.product.reorder_threshold,
    });
  }

  return order;
};

/**
 * Cancel an order.
 */
const cancelOrder = async (orderId) => {
  const order = await Order.findByPk(orderId);
  if (!order) throw createError(404, 'Order not found.');
  if (order.status !== 'PENDING') throw createError(400, `Order is already ${order.status}.`);

  order.status = 'CANCELLED';
  await order.save();
  return order;
};

/**
 * Get all orders with optional status filter.
 */
const getOrders = async ({ status, productId } = {}) => {
  const where = {};
  if (status) where.status = status;
  if (productId) where.product_id = productId;

  return Order.findAll({
    where,
    include: [{ model: Product, as: 'product', attributes: ['id', 'name', 'category'] }],
    order: [['order_date', 'DESC']],
  });
};

module.exports = { autoCreateOrders, receiveOrder, cancelOrder, getOrders };
