const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del producto es obligatorio' },
    },
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'El precio no puede ser negativo' },
    },
  },
  costo: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00,
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'El stock no puede ser negativo' },
    },
  },
  stock_minimo: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
  },
  categoria: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: 'General',
  },
  codigo_barra: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
  },
  lote: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  proveedor_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  fecha_vencimiento: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  requiere_receta: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  imagen_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  unidades_por_blister: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: { args: [1], msg: 'Las unidades por blíster deben ser al menos 1' },
    },
  },
  unidades_por_caja: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: { args: [1], msg: 'Las unidades por caja deben ser al menos 1' },
    },
  },
  precio_blister: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'El precio por blíster no puede ser negativo' },
    },
  },
  precio_caja: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: { args: [0], msg: 'El precio por caja no puede ser negativo' },
    },
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'productos',
  timestamps: true,
});

module.exports = Product;