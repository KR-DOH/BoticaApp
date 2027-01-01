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
  'unidades_por_blister',
  'unidades_por_caja',
  'precio_blister',
  'precio_caja',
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

const SORT_OPTIONS = {
  nombre_asc: [['nombre', 'ASC']],
  nombre_desc: [['nombre', 'DESC']],
  precio_asc: [['precio', 'ASC']],
  precio_desc: [['precio', 'DESC']],
  stock_asc: [['stock', 'ASC']],
};

const getAllProducts = async (req, res, next) => {
  try {
    const {
      search,
      categoria,
      lowStock,
      requiereReceta,
      sort,
      page,
      limit,
      offset,
      activeOnly,
    } = req.query;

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

    if (requiereReceta === 'true') {
      where.requiere_receta = true;
    } else if (requiereReceta === 'false') {
      where.requiere_receta = false;
    }

    if (lowStock === 'true') {
      where[Op.and] = [
        sequelize.where(sequelize.col('stock'), '<=', sequelize.col('stock_minimo')),
      ];
    }

    const order = SORT_OPTIONS[sort] || SORT_OPTIONS.nombre_asc;
    const queryOptions = {
      where,
      include: [{ model: Supplier, as: 'proveedor', attributes: ['id', 'nombre', 'ruc'] }],
      order,
    };

    const parsedLimit = limit ? Math.min(200, Math.max(1, parseInt(limit, 10) || 12)) : null;
    const parsedPage = page ? Math.max(1, parseInt(page, 10) || 1) : 1;

    if (parsedLimit) {
      queryOptions.limit = parsedLimit;
      queryOptions.offset = offset !== undefined
        ? Math.max(0, parseInt(offset, 10) || 0)
        : (parsedPage - 1) * parsedLimit;
    } else if (offset !== undefined) {
      queryOptions.offset = Math.max(0, parseInt(offset, 10) || 0);
    }

    const { count, rows } = await Product.findAndCountAll(queryOptions);
    const effectiveLimit = parsedLimit || count || 1;
    const totalPages = Math.max(1, Math.ceil(count / effectiveLimit));

    res.json({
      success: true,
      total: count,
      page: parsedPage,
      limit: parsedLimit || count,
      totalPages,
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
