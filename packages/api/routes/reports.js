const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

/**
 * @swagger
 * tags:
 *   name: Reportes
 *   description: Analítica y exportación de reportes en PDF, Excel y CSV
 */

/**
 * @swagger
 * /api/reports/analytics:
 *   get:
 *     summary: Obtener analítica integral de ventas, inventario y productos destacados
 *     tags: [Reportes]
 *     responses:
 *       200:
 *         description: Datos estadísticos y agregaciones para gráficos
 */
router.get('/analytics', verifyToken, requireRole(['admin', 'farmaceutico']), reportsController.getAnalytics);

/**
 * @swagger
 * /api/reports/export/csv:
 *   get:
 *     summary: Exportar datos en formato CSV
 *     tags: [Reportes]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [sales, products]
 *         description: Tipo de reporte a exportar
 *     responses:
 *       200:
 *         description: Archivo CSV descargable
 */
router.get('/export/csv', verifyToken, requireRole(['admin', 'farmaceutico']), reportsController.exportCSV);

/**
 * @swagger
 * /api/reports/export/excel:
 *   get:
 *     summary: Exportar reporte detallado en formato Microsoft Excel (.xlsx)
 *     tags: [Reportes]
 *     responses:
 *       200:
 *         description: Archivo Excel descargable con hojas de ventas e inventario
 */
router.get('/export/excel', verifyToken, requireRole(['admin', 'farmaceutico']), reportsController.exportExcel);

/**
 * @swagger
 * /api/reports/export/pdf:
 *   get:
 *     summary: Exportar reporte en formato PDF listo para imprimir
 *     tags: [Reportes]
 *     responses:
 *       200:
 *         description: Documento PDF oficial
 */
router.get('/export/pdf', verifyToken, requireRole(['admin', 'farmaceutico']), reportsController.exportPDF);

module.exports = router;
