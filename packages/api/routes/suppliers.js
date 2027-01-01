const express = require('express');
const router = express.Router();
const suppliersController = require('../controllers/suppliersController');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

/**
 * @swagger
 * tags:
 *   name: Proveedores
 *   description: Gestión de laboratorios y proveedores farmacéuticos
 */

/**
 * @swagger
 * /api/suppliers:
 *   get:
 *     summary: Listar todos los proveedores
 *     tags: [Proveedores]
 *     responses:
 *       200:
 *         description: Lista de proveedores
 */
router.get('/', verifyToken, requireRole(['admin', 'farmaceutico']), suppliersController.getAllSuppliers);

/**
 * @swagger
 * /api/suppliers/{id}:
 *   get:
 *     summary: Obtener proveedor por ID
 *     tags: [Proveedores]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalle del proveedor
 */
router.get('/:id', verifyToken, requireRole(['admin', 'farmaceutico']), suppliersController.getSupplierById);

/**
 * @swagger
 * /api/suppliers:
 *   post:
 *     summary: Registrar un nuevo proveedor
 *     tags: [Proveedores]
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
 *               - ruc
 *     responses:
 *       201:
 *         description: Proveedor registrado
 */
router.post('/', verifyToken, requireRole(['admin', 'farmaceutico']), suppliersController.createSupplier);

/**
 * @swagger
 * /api/suppliers/{id}:
 *   put:
 *     summary: Actualizar un proveedor
 *     tags: [Proveedores]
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
 *         description: Proveedor actualizado
 */
router.put('/:id', verifyToken, requireRole(['admin', 'farmaceutico']), suppliersController.updateSupplier);

/**
 * @swagger
 * /api/suppliers/{id}:
 *   delete:
 *     summary: Eliminar un proveedor
 *     tags: [Proveedores]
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
 *         description: Proveedor eliminado
 */
router.delete('/:id', verifyToken, requireRole(['admin']), suppliersController.deleteSupplier);

module.exports = router;
