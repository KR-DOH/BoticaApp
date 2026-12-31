const { Op } = require('sequelize');
const { sequelize, Product, Supplier } = require('../models');

const ALLOWED_PRODUCT_FIELDS = [
  'nombre',
  'descripcion',
  'precio',
  'costo',
  'stock',
  'stock_minimo',
  'categoria',
  'codigo_barra',
  'lote',
  'proveedor_id',
  'fecha_vencimiento',
  'requiere_receta',
  'imagen_url',
  'activo',
];

const pickAllowed = (source, allowedKeys) => {
  const result = {};
  for (const key of allowedKeys) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

const getAllProducts = async (req, res, next) => {
  try {
    const { search, categoria, lowStock, limit, offset, activeOnly } = req.query;

    const where = {};

    if (activeOnly !== 'false') {
      where.activo = true;
    }

    if (search) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { descripcion: { [Op.iLike]: `%${search}%` } },
        { codigo_barra: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (categoria && categoria !== 'Todas') {
      where.categoria = categoria;
    }

    if (lowStock === 'true') {
      where[Op.and] = [
        sequelize.where(sequelize.col('stock'), '<=', sequelize.col('stock_minimo')),
      ];
    }

    const queryOptions = {
      where,
      include: [{ model: Supplier, as: 'proveedor', attributes: ['id', 'nombre', 'ruc'] }],
      order: [['nombre', 'ASC']],
    };

    if (limit) queryOptions.limit = parseInt(limit, 10);
    if (offset) queryOptions.offset = parseInt(offset, 10);

    const { count, rows } = await Product.findAndCountAll(queryOptions);

    res.json({
      success: true,
      total: count,
      products: rows,
    });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(parseInt(id, 10))) {
      return res.status(400).json({
        success: false,
        message: 'ID de producto inválido',
      });
    }

    const product = await Product.findByPk(parseInt(id, 10), {
      include: [{ model: Supplier, as: 'proveedor' }],
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
      });
    }

    res.json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      nombre,
      descripcion,
      precio,
      costo,
      stock,
      stock_minimo,
      categoria,
      codigo_barra,
      lote,
      proveedor_id,
      fecha_vencimiento,
      requiere_receta,
      imagen_url,
    } = req.body;

    if (!nombre || precio === undefined || Number.isNaN(parseFloat(precio)) || parseFloat(precio) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y precio válido son obligatorios',
      });
    }

    const product = await Product.create({
      nombre: String(nombre).trim(),
      descripcion,
      precio: parseFloat(precio),
      costo: costo || 0,
      stock: stock || 0,
      stock_minimo: stock_minimo || 10,
      categoria: categoria || 'General',
      codigo_barra,
      lote,
      proveedor_id,
      fecha_vencimiento,
      requiere_receta: !!requiere_receta,
      imagen_url,
    });

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
      });
    }

    const payload = pickAllowed(req.body, ALLOWED_PRODUCT_FIELDS);
    await product.update(payload);

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      product,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
      });
    }

    // Soft delete by default or hard delete
    await product.update({ activo: false });

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente',
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      attributes: ['categoria'],
      group: ['categoria'],
      where: { activo: true },
    });

    const categories = products.map(p => p.categoria).filter(Boolean);
    res.json({
      success: true,
      categories: ['Todas', ...categories],
    });
  } catch (error) {
    next(error);
  }
};

const getStockAlerts = async (req, res, next) => {
  try {
    const lowStockProducts = await Product.findAll({
      where: {
        activo: true,
        [Op.and]: [
          sequelize.where(sequelize.col('stock'), '<=', sequelize.col('stock_minimo')),
        ],
      },
      order: [['stock', 'ASC']],
    });

    res.json({
      success: true,
      count: lowStockProducts.length,
      products: lowStockProducts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getStockAlerts,
};
