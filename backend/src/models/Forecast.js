const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Forecast = sequelize.define('Forecast', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    forecast_value: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    date_range_start: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    date_range_end: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  }, {
    tableName: 'forecasts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  });

  return Forecast;
};
