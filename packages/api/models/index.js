const { sequelize, initDatabase } = require('../config/database');
const User = require('./User');
const Supplier = require('./Supplier');
const Product = require('./Product');
const Sale = require('./Sale');
const SaleItem = require('./SaleItem');
const Recipe = require('./Recipe');

// Define Relationships

// Supplier -> Products
Supplier.hasMany(Product, { foreignKey: 'proveedor_id', as: 'productos' });
Product.belongsTo(Supplier, { foreignKey: 'proveedor_id', as: 'proveedor' });

// User -> Sales
User.hasMany(Sale, { foreignKey: 'usuario_id', as: 'ventas' });
Sale.belongsTo(User, { foreignKey: 'usuario_id', as: 'vendedor' });

// Sale -> SaleItems
Sale.hasMany(SaleItem, { foreignKey: 'venta_id', as: 'detalles', onDelete: 'CASCADE' });
SaleItem.belongsTo(Sale, { foreignKey: 'venta_id', as: 'venta' });

// Product -> SaleItems
Product.hasMany(SaleItem, { foreignKey: 'producto_id', as: 'ventas_item' });
SaleItem.belongsTo(Product, { foreignKey: 'producto_id', as: 'producto' });

// User -> Recipes
User.hasMany(Recipe, { foreignKey: 'usuario_id', as: 'recetas' });
Recipe.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

module.exports = {
  sequelize,
  initDatabase,
  User,
  Supplier,
  Product,
  Sale,
  SaleItem,
  Recipe,
};