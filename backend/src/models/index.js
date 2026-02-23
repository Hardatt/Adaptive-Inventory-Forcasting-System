const sequelize = require('../config/database');

const User = require('./User')(sequelize);
const Product = require('./Product')(sequelize);
const Sale = require('./Sale')(sequelize);
const Forecast = require('./Forecast')(sequelize);
const Order = require('./Order')(sequelize);
const Log = require('./Log')(sequelize);

// ─── Associations ─────────────────────────────────────────────────────────────

// Product → Sales
Product.hasMany(Sale, { foreignKey: 'product_id', as: 'sales', onDelete: 'CASCADE' });
Sale.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Product → Forecasts
Product.hasMany(Forecast, { foreignKey: 'product_id', as: 'forecasts', onDelete: 'CASCADE' });
Forecast.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Product → Orders
Product.hasMany(Order, { foreignKey: 'product_id', as: 'orders', onDelete: 'CASCADE' });
Order.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// User → Logs (optional link)
User.hasMany(Log, { foreignKey: 'user_id', as: 'logs', onDelete: 'SET NULL' });
Log.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, User, Product, Sale, Forecast, Order, Log };
