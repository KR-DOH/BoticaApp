const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

/**
 * @swagger
 * tags:
 *   name: Ventas
 *   description: Punto de Venta (POS), transacciones y control de inventario
 */

/**
 * @swagger
 * /api/sales:
 *   get:
 *     summary: Listar todas las ventas registradas
 *     tags: [Ventas]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por número de comprobante o nombre de cliente
 *       - in: query
 *         name: metodo_pago
 *         schema:
 *           type: string
 *         description: Filtrar por método de pago
 *     responses:
 *       200:
 *         description: Historial de transacciones
 */
router.get('/', verifyToken, requireRole(['admin', 'farmaceutico']), salesController.getAllSales);

/**
 * @swagger
 * /api/sales/summary:
 *   get:
 *     summary: Obtener resumen estadístico de ventas diarias y acumuladas
 *     tags: [Ventas]
 *     responses:
 *       200:
 *         description: Resumen financiero
 */
router.get('/summary', verifyToken, requireRole(['admin', 'farmaceutico']), salesController.getSalesSummary);

/**
 * @swagger
 * /api/sales/{id}:
 *   get:
 *     summary: Obtener detalle completo de una venta con sus líneas de producto
 *     tags: [Ventas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalle de la venta
 *       404:
 *         description: Venta no encontrada
 */
router.get('/:id', verifyToken, requireRole(['admin', 'farmaceutico']), salesController.getSaleById);

/**
 * @swagger
 * /api/sales:
 *   post:
 *     summary: Registrar una nueva venta (POS) y descontar stock automáticamente
 *     tags: [Ventas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               cliente_nombre:
 *                 type: string
 *                 example: Ana García
 *               metodo_pago:
 *                 type: string
 *                 enum: [Efectivo, Tarjeta, Yape, Plin, Transferencia]
 *                 example: Efectivo
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - producto_id
 *                     - cantidad
 *                   properties:
 *                     producto_id:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       201:
 *         description: Venta completada y stock actualizado
 *       400:
 *         description: Stock insuficiente o datos inválidos
 */
router.post('/', verifyToken, requireRole(['admin', 'farmaceutico']), salesController.createSale);

module.exports = router;