const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SaleItem = sequelize.define('SaleItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  venta_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  producto_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: { args: [1], msg: 'La cantidad debe ser al menos 1' },
    },
  },
  unidad: {
    type: DataTypes.STRING(15),
    allowNull: false,
    defaultValue: 'UNIDAD',
    validate: {
      isIn: {
        args: [['UNIDAD', 'BLISTER', 'CAJA']],
        msg: 'Unidad de venta no válida',
      },
    },
  },
  factor: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    validate: {
      min: { args: [1], msg: 'El factor de conversión debe ser al menos 1' },
    },
  },
  precio_original: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
}, {
  tableName: 'venta_detalles',
  timestamps: true,
});

module.exports = SaleItem;
