const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Log = sequelize.define('Log', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    event_type: {
      type: DataTypes.ENUM('AUTH', 'ORDER', 'FORECAST', 'PRODUCT', 'SALE', 'LLM', 'SYSTEM'),
      allowNull: true,
    },
    endpoint: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    method: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    status_code: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    correlation_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
  }, {
    tableName: 'logs',
    timestamps: true,
    createdAt: 'timestamp',
    updatedAt: false,
  });

  return Log;
};
