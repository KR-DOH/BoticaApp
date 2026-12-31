const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Sale = sequelize.define('Sale', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  numero_comprobante: {
    type: DataTypes.STRING(30),
    allowNull: true,
    unique: true,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  cliente_nombre: {
    type: DataTypes.STRING(120),
    allowNull: false,
    defaultValue: 'Público General',
  },
  cliente_documento: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  igv: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  descuento: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'El total no puede ser negativo' },
    },
  },
  metodo_pago: {
    type: DataTypes.STRING(40),
    allowNull: false,
    defaultValue: 'Efectivo',
    validate: {
      isIn: {
        args: [['Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Transferencia']],
        msg: 'Método de pago no válido',
      },
    },
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'Completada',
  },
  notas: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'ventas',
  timestamps: true,
});

module.exports = Sale;