const { Op } = require('sequelize');
const { sequelize, Sale, SaleItem, Product, User } = require('../models');
const { RECEIPT_SERIES } = require('../config/company');

const getAllSales = async (req, res, next) => {
  try {
    const { startDate, endDate, tipo_comprobante, metodo_pago, search, page, limit, offset } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.fecha = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      where.fecha = { [Op.gte]: new Date(startDate) };
    } else if (endDate) {
      where.fecha = { [Op.lte]: new Date(endDate) };
    }

    if (tipo_comprobante && tipo_comprobante !== 'Todos') {
      where.tipo_comprobante = tipo_comprobante;
    }

    if (metodo_pago && metodo_pago !== 'Todos') {
      where.metodo_pago = metodo_pago;
    }

    if (search) {
      where[Op.or] = [
        { numero_comprobante: { [Op.iLike]: `%${search}%` } },
        { cliente_nombre: { [Op.iLike]: `%${search}%` } },
        { cliente_documento: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const queryOptions = {
      where,
      include: [
        { model: User, as: 'vendedor', attributes: ['id', 'nombre', 'email'] },
        {
          model: SaleItem,
          as: 'detalles',
          include: [
            {
              model: Product,
              as: 'producto',
              attributes: ['id', 'nombre', 'categoria', 'precio', 'codigo_barra', 'imagen_url'],
            },
          ],
        },
      ],
      order: [['fecha', 'DESC']],
      distinct: true,
    };

    const hasPaging = page !== undefined || limit !== undefined || offset !== undefined;
    const parsedPage = page ? Math.max(1, parseInt(page, 10) || 1) : 1;
    const parsedLimit = limit
      ? Math.min(200, Math.max(1, parseInt(limit, 10) || 12))
      : page
        ? 12
        : null;

    if (parsedLimit) {
      queryOptions.limit = parsedLimit;
      queryOptions.offset = offset !== undefined
        ? Math.max(0, parseInt(offset, 10) || 0)
        : (parsedPage - 1) * parsedLimit;
    } else if (offset !== undefined) {
      queryOptions.offset = Math.max(0, parseInt(offset, 10) || 0);
    }

    const { count, rows } = await Sale.findAndCountAll(queryOptions);
    const effectiveLimit = parsedLimit || count || 1;
    const totalPages = Math.max(1, Math.ceil(count / effectiveLimit));

    res.json({
      success: true,
      total: count,
      page: hasPaging ? parsedPage : 1,
      limit: parsedLimit || count,
      totalPages,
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
      tipo_comprobante = 'Boleta',
      metodo_pago,
      monto_recibido,
      items,
      descuento = 0,
      notas,
    } = req.body;

    const validTypes = Object.keys(RECEIPT_SERIES);
    const receiptType = validTypes.includes(tipo_comprobante) ? tipo_comprobante : 'Boleta';

    // SUNAT validation: Factura requires 11-digit RUC and customer name
    const cleanDoc = cliente_documento ? String(cliente_documento).trim() : '';
    const cleanName = cliente_nombre ? String(cliente_nombre).trim() : '';
    if (receiptType === 'Factura') {
      if (!/^\d{11}$/.test(cleanDoc)) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Para emitir Factura Electrónica se requiere un RUC válido de 11 dígitos.',
        });
      }
      if (!cleanName) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Para emitir Factura Electrónica se requiere la razón social del cliente.',
        });
      }
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'La venta debe contener al menos un producto en el detalle.',
      });
    }

    let calculatedSubtotal = 0;
    const itemsToCreate = [];

    // Check stock, resolve unit/factor, allow edited price (>0, <=100000), calculate amounts
    const VALID_UNITS = ['UNIDAD', 'BLISTER', 'CAJA'];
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

      const unidad = item.unidad ? String(item.unidad).toUpperCase().trim() : 'UNIDAD';
      if (!VALID_UNITS.includes(unidad)) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Unidad "${unidad}" no válida. Use UNIDAD, BLISTER o CAJA.`,
        });
      }

      let factor = 1;
      let defaultUnitPrice = parseFloat(product.precio);

      if (unidad === 'BLISTER') {
        const upb = parseInt(product.unidades_por_blister, 10);
        if (!upb || upb <= 0) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `"${product.nombre}" no tiene presentación por BLISTER disponible.`,
          });
        }
        factor = upb;
        defaultUnitPrice = product.precio_blister !== null && product.precio_blister !== undefined
          ? parseFloat(product.precio_blister)
          : parseFloat((parseFloat(product.precio) * factor).toFixed(2));
      } else if (unidad === 'CAJA') {
        const upc = parseInt(product.unidades_por_caja, 10);
        if (!upc || upc <= 0) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `"${product.nombre}" no tiene presentación por CAJA disponible.`,
          });
        }
        factor = upc;
        defaultUnitPrice = product.precio_caja !== null && product.precio_caja !== undefined
          ? parseFloat(product.precio_caja)
          : parseFloat((parseFloat(product.precio) * factor).toFixed(2));
      }

      const requiredBaseUnits = quantity * factor;
      if (product.stock < requiredBaseUnits) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para "${product.nombre}". Disponible: ${product.stock} unidad(es) base; solicitado: ${quantity} ${unidad} (${requiredBaseUnits} unidad(es) base).`,
        });
      }

      let unitPrice = defaultUnitPrice;
      if (item.precio_unitario !== undefined && item.precio_unitario !== null && item.precio_unitario !== '') {
        const customPrice = parseFloat(item.precio_unitario);
        if (!Number.isFinite(customPrice) || customPrice <= 0 || customPrice > 100000) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Precio unitario inválido para "${product.nombre}". Debe ser mayor a 0 y hasta 100000.`,
          });
        }
        unitPrice = parseFloat(customPrice.toFixed(2));
      }

      const lineSubtotal = parseFloat((unitPrice * quantity).toFixed(2));
      calculatedSubtotal += lineSubtotal;

      // Deduct stock atomically in base units
      await product.update({ stock: product.stock - requiredBaseUnits }, { transaction });

      itemsToCreate.push({
        producto_id: product.id,
        cantidad: quantity,
        unidad,
        factor,
        precio_original: parseFloat(defaultUnitPrice.toFixed(2)),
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

    // Generate sequential receipt number safely per SUNAT series (B001 / F001 / NV01)
    const series = RECEIPT_SERIES[receiptType];
    const lastSaleInSeries = await Sale.findOne({
      where: {
        numero_comprobante: { [Op.like]: `${series}-%` },
      },
      order: [['id', 'DESC']],
      transaction,
    });
    let nextCorrelative = 1;
    if (lastSaleInSeries && lastSaleInSeries.numero_comprobante) {
      const parts = lastSaleInSeries.numero_comprobante.split('-');
      const parsed = parseInt(parts[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        nextCorrelative = parsed + 1;
      }
    }
    const receiptNumber = `${series}-${String(nextCorrelative).padStart(8, '0')}`;

    const rawReceived = monto_recibido !== undefined && monto_recibido !== '' && monto_recibido !== null
      ? parseFloat(monto_recibido)
      : totalAmount;
    const receivedAmount = Number.isFinite(rawReceived) && rawReceived >= totalAmount
      ? parseFloat(rawReceived.toFixed(2))
      : totalAmount;
    const changeAmount = parseFloat((receivedAmount - totalAmount).toFixed(2));

    const sale = await Sale.create({
      numero_comprobante: receiptNumber,
      tipo_comprobante: receiptType,
      usuario_id: req.user ? req.user.id : null,
      cliente_nombre: cleanName || 'Cliente sin identificar',
      cliente_documento: cleanDoc || null,
      fecha: new Date(),
      subtotal: parseFloat(calculatedSubtotal.toFixed(2)),
      igv: igvAmount,
      descuento: discountAmount,
      total: totalAmount,
      monto_recibido: receivedAmount,
      vuelto: changeAmount,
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
