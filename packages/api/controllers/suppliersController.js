const { Op } = require('sequelize');
const { Supplier, Product } = require('../models');

const getAllSuppliers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const where = { activo: true };

    if (search) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${search}%` } },
        { ruc: { [Op.iLike]: `%${search}%` } },
        { contacto: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const suppliers = await Supplier.findAll({
      where,
      include: [{ model: Product, as: 'productos', attributes: ['id', 'nombre', 'stock', 'precio'] }],
      order: [['nombre', 'ASC']],
    });

    res.json({
      success: true,
      suppliers,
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

    const existing = await Supplier.findOne({ where: { ruc } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe un proveedor registrado con este RUC',
      });
    }

    const supplier = await Supplier.create({
      nombre,
      ruc,
      contacto,
      telefono,
      email,
      direccion,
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

    await supplier.update(req.body);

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
