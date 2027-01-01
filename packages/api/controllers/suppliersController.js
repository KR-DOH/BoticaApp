const { Op } = require('sequelize');
const { Supplier, Product } = require('../models');

const ALLOWED_SUPPLIER_FIELDS = ['nombre', 'ruc', 'contacto', 'telefono', 'email', 'direccion', 'activo'];
const pickAllowed = (source, allowedKeys) => {
  const result = {};
  for (const key of allowedKeys) {
    if (source[key] !== undefined) result[key] = source[key];
  }
  return result;
};

const getAllSuppliers = async (req, res, next) => {
  try {
    const { search, page, limit } = req.query;
    const where = { activo: true };

    if (search) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { ruc: { [Op.iLike]: `%${search}%` } },
        { contacto: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const queryOptions = {
      where,
      include: [{ model: Product, as: 'productos', attributes: ['id', 'nombre', 'stock', 'precio'] }],
      order: [['nombre', 'ASC']],
      distinct: true,
    };

    const parsedLimit = limit ? Math.min(200, Math.max(1, parseInt(limit, 10) || 12)) : null;
    const parsedPage = page ? Math.max(1, parseInt(page, 10) || 1) : 1;
    if (parsedLimit) {
      queryOptions.limit = parsedLimit;
      queryOptions.offset = (parsedPage - 1) * parsedLimit;
    }

    const { count, rows } = await Supplier.findAndCountAll(queryOptions);
    const effectiveLimit = parsedLimit || count || 1;

    res.json({
      success: true,
      total: count,
      page: parsedPage,
      limit: parsedLimit || count,
      totalPages: Math.max(1, Math.ceil(count / effectiveLimit)),
      suppliers: rows,
    });
  } catch (error) {
    next(error);
  }
};

const getSupplierById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.findByPk(id, {
      include: [{ model: Product, as: 'productos' }],
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Proveedor no encontrado',
      });
    }

    res.json({
      success: true,
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

const createSupplier = async (req, res, next) => {
  try {
    const { nombre, ruc, contacto, telefono, email, direccion } = req.body;

    if (!nombre || !ruc) {
      return res.status(400).json({
        success: false,
        message: 'Nombre y RUC son campos obligatorios',
      });
    }

    const cleanRuc = String(ruc).trim();
    const existing = await Supplier.findOne({ where: { ruc: cleanRuc } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe un proveedor registrado con este RUC',
      });
    }

    const supplier = await Supplier.create({
      nombre: String(nombre).trim(),
      ruc: cleanRuc,
      contacto: contacto ? String(contacto).trim() : null,
      telefono: telefono ? String(telefono).trim() : null,
      email: email && String(email).trim() ? String(email).trim() : null,
      direccion: direccion ? String(direccion).trim() : null,
    });

    res.status(201).json({
      success: true,
      message: 'Proveedor registrado exitosamente',
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

const updateSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.findByPk(id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Proveedor no encontrado',
      });
    }

    const payload = pickAllowed(req.body, ALLOWED_SUPPLIER_FIELDS);
    if (payload.email !== undefined && String(payload.email).trim() === '') {
      payload.email = null;
    }
    await supplier.update(payload);

    res.json({
      success: true,
      message: 'Proveedor actualizado exitosamente',
      supplier,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const supplier = await Supplier.findByPk(id);

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: 'Proveedor no encontrado',
      });
    }

    await supplier.update({ activo: false });

    res.json({
      success: true,
      message: 'Proveedor eliminado exitosamente',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
