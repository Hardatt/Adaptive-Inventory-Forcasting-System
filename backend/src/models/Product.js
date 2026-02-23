const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: { notEmpty: true },
    },
    category: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    current_stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0 },
    },
    reorder_threshold: {
      type: DataTypes.INTEGER,
      defaultValue: 10,
      validate: { min: 0 },
    },
    lead_time_days: {
      type: DataTypes.INTEGER,
      defaultValue: 7,
      validate: { min: 1 },
    },
  }, {
    tableName: 'products',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return Product;
};
