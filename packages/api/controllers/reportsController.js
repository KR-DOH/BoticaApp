const { Op } = require('sequelize');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { sequelize, Sale, SaleItem, Product, User, Supplier } = require('../models');

/**
 * Get comprehensive analytics for charts and dashboard
 */
const getAnalytics = async (req, res, next) => {
  try {
    const allSales = await Sale.findAll({
      include: [
        {
          model: SaleItem,
          as: 'detalles',
          include: [{ model: Product, as: 'producto' }],
        },
      ],
      order: [['fecha', 'ASC']],
    });

    const totalRevenue = allSales.reduce((sum, s) => sum + parseFloat(s.total || 0), 0);
    const totalSalesCount = allSales.length;

    // Monthly breakdown
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const monthlyTotals = new Array(12).fill(0);
    const monthlyOrders = new Array(12).fill(0);

    const now = new Date();
    const currentYear = now.getFullYear();

    allSales.forEach(sale => {
      const saleDate = new Date(sale.fecha);
      if (saleDate.getFullYear() === currentYear) {
        const monthIndex = saleDate.getMonth();
        monthlyTotals[monthIndex] += parseFloat(sale.total || 0);
        monthlyOrders[monthIndex] += 1;
      }
    });

    // Category breakdown
    const categoryTotals = {};
    const productSalesMap = {};

    allSales.forEach(sale => {
      if (sale.detalles && Array.isArray(sale.detalles)) {
        sale.detalles.forEach(detail => {
          const category = detail.producto ? detail.producto.categoria : 'General';
          const subtotal = parseFloat(detail.subtotal || 0);
          categoryTotals[category] = (categoryTotals[category] || 0) + subtotal;

          const prodName = detail.producto ? detail.producto.nombre : 'Producto #' + detail.producto_id;
          productSalesMap[prodName] = (productSalesMap[prodName] || 0) + detail.cantidad;
        });
      }
    });

    // Top 5 products
    const topProducts = Object.entries(productSalesMap)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Products & stock metrics (real comparison against stock_minimo)
    const lowStockWhere = {
      activo: true,
      [Op.and]: [
        sequelize.where(sequelize.col('stock'), '<=', sequelize.col('stock_minimo')),
      ],
    };
    const [totalProducts, lowStockCount, lowStockProducts] = await Promise.all([
      Product.count({ where: { activo: true } }),
      Product.count({ where: lowStockWhere }),
      Product.findAll({ where: lowStockWhere, order: [['stock', 'ASC']], limit: 10 }),
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalSalesCount,
        totalProducts,
        lowStockCount,
        monthlyData: {
          labels: months,
          revenue: monthlyTotals.map(val => parseFloat(val.toFixed(2))),
          orders: monthlyOrders,
        },
        categoryData: categoryTotals,
        topProducts,
        lowStockProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export data as CSV
 */
const exportCSV = async (req, res, next) => {
  try {
    const { type = 'sales' } = req.query;

    if (type === 'products') {
      const products = await Product.findAll({
        where: { activo: true },
        include: [{ model: Supplier, as: 'proveedor', attributes: ['nombre'] }],
        order: [['nombre', 'ASC']],
      });

      let csv = '\uFEFFID,Nombre,Categoría,Precio,Stock,Stock Mínimo,Lote,Proveedor,Vencimiento\n';
      products.forEach(p => {
        const prov = p.proveedor ? p.proveedor.nombre.replace(/"/g, '""') : 'N/A';
        const name = (p.nombre || '').replace(/"/g, '""');
        const cat = (p.categoria || '').replace(/"/g, '""');
        csv += `${p.id},"${name}","${cat}",${p.precio},${p.stock},${p.stock_minimo},"${p.lote || ''}","${prov}",${p.fecha_vencimiento || ''}\n`;
      });

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="inventario_botica_${Date.now()}.csv"`);
      return res.send(csv);
    }

    // Default: export sales
    const sales = await Sale.findAll({
      include: [
        { model: User, as: 'vendedor', attributes: ['nombre'] },
      ],
      order: [['fecha', 'DESC']],
    });

    let csv = '\uFEFFComprobante,Cliente,Documento,Fecha,Método Pago,Subtotal,IGV,Total,Estado,Vendedor\n';
    sales.forEach(s => {
      const fecha = new Date(s.fecha).toLocaleString('es-PE');
      const cliente = (s.cliente_nombre || '').replace(/"/g, '""');
      const vendedor = s.vendedor ? s.vendedor.nombre.replace(/"/g, '""') : 'Sistema';
      csv += `"${s.numero_comprobante || s.id}","${cliente}","${s.cliente_documento || ''}","${fecha}","${s.metodo_pago}",${s.subtotal},${s.igv},${s.total},"${s.estado}","${vendedor}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="ventas_botica_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

/**
 * Export data as Excel (.xlsx) using ExcelJS
 */
const exportExcel = async (req, res, next) => {
  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Botica San Juan Management System';
    workbook.created = new Date();

    // Sheet 1: Ventas
    const salesSheet = workbook.addWorksheet('Reporte de Ventas');
    salesSheet.columns = [
      { header: 'Comprobante', key: 'comprobante', width: 18 },
      { header: 'Cliente', key: 'cliente', width: 25 },
      { header: 'Fecha', key: 'fecha', width: 22 },
      { header: 'Método Pago', key: 'metodo', width: 16 },
      { header: 'Subtotal (S/.)', key: 'subtotal', width: 16 },
      { header: 'IGV 18% (S/.)', key: 'igv', width: 16 },
      { header: 'Total (S/.)', key: 'total', width: 16 },
      { header: 'Estado', key: 'estado', width: 15 },
    ];

    // Header styling
    salesSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    salesSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF00A86B' }, // Emerald green
    };

    const sales = await Sale.findAll({ order: [['fecha', 'DESC']] });
    sales.forEach(s => {
      salesSheet.addRow({
        comprobante: s.numero_comprobante || `V-${s.id}`,
        cliente: s.cliente_nombre,
        fecha: new Date(s.fecha).toLocaleString('es-PE'),
        metodo: s.metodo_pago,
        subtotal: parseFloat(s.subtotal),
        igv: parseFloat(s.igv),
        total: parseFloat(s.total),
        estado: s.estado,
      });
    });

    // Sheet 2: Inventario
    const invSheet = workbook.addWorksheet('Inventario de Productos');
    invSheet.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Producto', key: 'nombre', width: 30 },
      { header: 'Categoría', key: 'categoria', width: 20 },
      { header: 'Precio Unit. (S/.)', key: 'precio', width: 18 },
      { header: 'Stock Actual', key: 'stock', width: 15 },
      { header: 'Stock Mínimo', key: 'minimo', width: 15 },
      { header: 'Vencimiento', key: 'vence', width: 16 },
      { header: 'Estado Stock', key: 'estado', width: 16 },
    ];

    invSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    invSheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF007BFF' }, // Royal blue
    };

    const products = await Product.findAll({ where: { activo: true }, order: [['nombre', 'ASC']] });
    products.forEach(p => {
      const status = p.stock === 0 ? 'Agotado' : (p.stock <= p.stock_minimo ? 'Stock Crítico' : 'Disponible');
      invSheet.addRow({
        id: p.id,
        nombre: p.nombre,
        categoria: p.categoria,
        precio: parseFloat(p.precio),
        stock: p.stock,
        minimo: p.stock_minimo,
        vence: p.fecha_vencimiento || 'N/A',
        estado: status,
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="reporte_botica_${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

/**
 * Export report as printable PDF using PDFKit
 */
const exportPDF = async (req, res, next) => {
  try {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte_botica_${Date.now()}.pdf"`);

    doc.pipe(res);

    // Header / Brand
    doc.rect(0, 0, doc.page.width, 80).fill('#00A86B');
    doc.fontSize(22).fillColor('#FFFFFF').font('Helvetica-Bold').text('BOTICAS SAN JUAN', 40, 25);
    doc.fontSize(10).fillColor('#FFFFFF').font('Helvetica').text('Reporte Oficial de Ventas e Inventario', 40, 52);
    doc.fontSize(9).fillColor('#FFFFFF').text(`Generado: ${new Date().toLocaleString('es-PE')}`, doc.page.width - 200, 52, { align: 'right' });

    doc.moveDown(3);
    doc.fillColor('#2C3E50');

    // Summary Section
    const allSales = await Sale.findAll({ order: [['fecha', 'DESC']] });
    const totalRev = allSales.reduce((sum, s) => sum + parseFloat(s.total || 0), 0);
    const totalProds = await Product.count({ where: { activo: true } });

    doc.rect(40, 100, doc.page.width - 80, 55).fillAndStroke('#F0F7FF', '#007BFF');
    doc.fillColor('#007BFF').fontSize(11).font('Helvetica-Bold').text('RESUMEN EJECUTIVO', 55, 110);
    doc.fillColor('#2C3E50').fontSize(10).font('Helvetica')
      .text(`Total Ventas: ${allSales.length} transacciones  |  Monto Total: S/. ${totalRev.toFixed(2)}  |  Productos Activos: ${totalProds}`, 55, 128);

    doc.moveDown(3.5);

    // Sales Table Header
    const tableTop = 180;
    doc.rect(40, tableTop, doc.page.width - 80, 24).fill('#2C3E50');
    doc.fillColor('#FFFFFF').fontSize(9).font('Helvetica-Bold');
    doc.text('Comprobante', 50, tableTop + 7);
    doc.text('Cliente', 160, tableTop + 7);
    doc.text('Método', 320, tableTop + 7);
    doc.text('Fecha', 400, tableTop + 7);
    doc.text('Total (S/.)', 480, tableTop + 7, { align: 'right', width: 65 });

    let y = tableTop + 28;
    const recentSales = allSales.slice(0, 20);

    recentSales.forEach((s, idx) => {
      if (y > 750) {
        doc.addPage();
        y = 50;
      }

      if (idx % 2 === 0) {
        doc.rect(40, y - 4, doc.page.width - 80, 20).fill('#F8F9FA');
      }

      doc.fillColor('#2C3E50').fontSize(8.5).font('Helvetica');
      doc.text(s.numero_comprobante || `B001-${s.id}`, 50, y);
      doc.text((s.cliente_nombre || '').substring(0, 25), 160, y);
      doc.text(s.metodo_pago || 'Efectivo', 320, y);
      doc.text(new Date(s.fecha).toLocaleDateString('es-PE'), 400, y);
      doc.text(`S/. ${parseFloat(s.total).toFixed(2)}`, 480, y, { align: 'right', width: 65 });

      y += 20;
    });

    // Footer
    doc.fontSize(8).fillColor('#888888').text(
      'Boticas San Juan - Documento confidencial generado automáticamente por el sistema.',
      40,
      doc.page.height - 30,
      { align: 'center', width: doc.page.width - 80 }
    );

    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalytics,
  exportCSV,
  exportExcel,
  exportPDF,
};
