const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Order = sequelize.define('Order', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    quantity_ordered: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    order_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    expected_arrival_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'RECEIVED', 'CANCELLED'),
      defaultValue: 'PENDING',
    },
  }, {
    tableName: 'orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return Order;
};
