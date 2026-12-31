const { Op } = require('sequelize');
const { sequelize, Sale, SaleItem, Product, User } = require('../models');

const getAllSales = async (req, res, next) => {
  try {
    const { startDate, endDate, metodo_pago, search, limit, offset } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.fecha = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    if (metodo_pago && metodo_pago !== 'Todos') {
      where.metodo_pago = metodo_pago;
    }

    if (search) {
      where[Op.or] = [
        { numero_comprobante: { [Op.iLike]: `%${search}%` } },
        { cliente_nombre: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const queryOptions = {
      where,
      include: [
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'email'] },
        {
          model: SaleItem,
          as: 'detalles',
          include: [{ model: Product, as: 'producto', attributes: ['id', 'nombre', 'categoria', 'precio'] }],
        },
      ],
      order: [['fecha', 'DESC']],
    };

    if (limit) queryOptions.limit = parseInt(limit, 10);
    if (offset) queryOptions.offset = parseInt(offset, 10);

    const { count, rows } = await Sale.findAndCountAll(queryOptions);

    res.json({
      success: true,
      total: count,
      sales: rows,
    });
  } catch (error) {
    next(error);
  }
};

const getSaleById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sale = await Sale.findByPk(id, {
      include: [
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'email'] },
        {
          model: SaleItem,
          as: 'detalles',
          include: [{ model: Product, as: 'producto' }],
        },
      ],
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Venta no encontrada',
      });
    }

    res.json({
      success: true,
      sale,
    });
  } catch (error) {
    next(error);
  }
};

const createSale = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const {
      cliente_nombre,
      cliente_documento,
      metodo_pago,
      items,
      descuento = 0,
      notas,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'La venta debe contener al menos un producto en el detalle.',
      });
    }

    let calculatedSubtotal = 0;
    const itemsToCreate = [];

    // Check stock and calculate amounts
    for (const item of items) {
      const product = await Product.findByPk(item.producto_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: `Producto con ID ${item.producto_id} no existe`,
        });
      }

      const quantity = parseInt(item.cantidad, 10);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Cantidad inválida para producto "${product.nombre}"`,
        });
      }

      if (product.stock < quantity) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para "${product.nombre}". Stock disponible: ${product.stock}, solicitado: ${quantity}`,
        });
      }

      const unitPrice = parseFloat(product.precio);
      const lineSubtotal = unitPrice * quantity;
      calculatedSubtotal += lineSubtotal;

      // Deduct stock atomically
      await product.update({ stock: product.stock - quantity }, { transaction });

      itemsToCreate.push({
        producto_id: product.id,
        cantidad: quantity,
        precio_unitario: unitPrice,
        subtotal: lineSubtotal,
      });
    }

    const rawDiscount = parseFloat(descuento);
    const discountAmount = Number.isFinite(rawDiscount) && rawDiscount > 0
      ? Math.min(rawDiscount, calculatedSubtotal)
      : 0;
    const baseAmount = Math.max(0, calculatedSubtotal - discountAmount);
    const igvAmount = parseFloat((baseAmount * 0.18).toFixed(2));
    const totalAmount = parseFloat((baseAmount + igvAmount).toFixed(2));

    // Generate sequential receipt number safely from max ID
    const lastId = (await Sale.max('id', { transaction })) || 0;
    const receiptNumber = `B001-${String(lastId + 1).padStart(8, '0')}`;

    const sale = await Sale.create({
      numero_comprobante: receiptNumber,
      usuario_id: req.user ? req.user.id : null,
      cliente_nombre: cliente_nombre || 'Público General',
      cliente_documento: cliente_documento || null,
      fecha: new Date(),
      subtotal: parseFloat(calculatedSubtotal.toFixed(2)),
      igv: igvAmount,
      descuento: discountAmount,
      total: totalAmount,
      metodo_pago: metodo_pago || 'Efectivo',
      estado: 'Completada',
      notas,
    }, { transaction });

    // Associate sale items
    for (const itemData of itemsToCreate) {
      await SaleItem.create({
        venta_id: sale.id,
        ...itemData,
      }, { transaction });
    }

    await transaction.commit();

    const createdSale = await Sale.findByPk(sale.id, {
      include: [
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'email'] },
        {
          model: SaleItem,
          as: 'detalles',
          include: [{ model: Product, as: 'producto' }],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Venta registrada exitosamente',
      sale: createdSale,
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

const getSalesSummary = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayRevenueRaw, todaySalesCount, allTimeRevenueRaw, totalSalesCount] = await Promise.all([
      Sale.sum('total', { where: { fecha: { [Op.gte]: today } } }),
      Sale.count({ where: { fecha: { [Op.gte]: today } } }),
      Sale.sum('total'),
      Sale.count(),
    ]);

    res.json({
      success: true,
      todayRevenue: parseFloat(todayRevenueRaw) || 0,
      todaySalesCount,
      allTimeRevenue: parseFloat(allTimeRevenueRaw) || 0,
      totalSalesCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSales,
  getSaleById,
  createSale,
  getSalesSummary,
};
