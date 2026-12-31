const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');
const { verifyToken, optionalToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

/**
 * @swagger
 * tags:
 *   name: Productos
 *   description: Gestión de inventario y medicamentos
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Listar productos con filtros y búsqueda
 *     tags: [Productos]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por nombre, descripción o código de barras
 *       - in: query
 *         name: categoria
 *         schema:
 *           type: string
 *         description: Filtrar por categoría
 *       - in: query
 *         name: lowStock
 *         schema:
 *           type: boolean
 *         description: Filtrar productos con stock bajo
 *     responses:
 *       200:
 *         description: Lista de productos
 */
router.get('/', optionalToken, productsController.getAllProducts);

/**
 * @swagger
 * /api/products/categories:
 *   get:
 *     summary: Obtener lista de categorías únicas de productos
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de categorías
 */
router.get('/categories', productsController.getCategories);

/**
 * @swagger
 * /api/products/alerts/low-stock:
 *   get:
 *     summary: Obtener alertas de stock crítico
 *     tags: [Productos]
 *     responses:
 *       200:
 *         description: Lista de productos con bajo inventario
 */
router.get('/alerts/low-stock', optionalToken, productsController.getStockAlerts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Obtener detalle de un producto
 *     tags: [Productos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalle del producto
 *       404:
 *         description: Producto no encontrado
 */
router.get('/:id', productsController.getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crear un nuevo producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - precio
 *             properties:
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               precio:
 *                 type: number
 *               stock:
 *                 type: integer
 *               categoria:
 *                 type: string
 *     responses:
 *       201:
 *         description: Producto creado
 */
router.post('/', verifyToken, requireRole(['admin', 'farmaceutico']), productsController.createProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Actualizar un producto existente
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto actualizado
 */
router.put('/:id', verifyToken, requireRole(['admin', 'farmaceutico']), productsController.updateProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Eliminar un producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Producto eliminado
 */
router.delete('/:id', verifyToken, requireRole(['admin']), productsController.deleteProduct);

module.exports = router;