const express = require('express');
const router = express.Router();
const recipesController = require('../controllers/recipesController');
const { verifyToken, optionalToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

/**
 * @swagger
 * tags:
 *   name: Recetas
 *   description: Gestión de recetas médicas digitales
 */

/**
 * @swagger
 * /api/recipes:
 *   get:
 *     summary: Listar recetas médicas
 *     tags: [Recetas]
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *         description: Filtrar por estado (Pendiente, Atendida, Cancelada)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Búsqueda por paciente, médico o diagnóstico
 *     responses:
 *       200:
 *         description: Lista de recetas
 */
router.get('/', optionalToken, recipesController.getAllRecipes);

/**
 * @swagger
 * /api/recipes/{id}:
 *   get:
 *     summary: Obtener receta por ID
 *     tags: [Recetas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalle de la receta
 */
router.get('/:id', optionalToken, recipesController.getRecipeById);

/**
 * @swagger
 * /api/recipes:
 *   post:
 *     summary: Registrar una nueva receta médica
 *     tags: [Recetas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paciente_nombre
 *               - medico
 *               - detalles
 *             properties:
 *               paciente_nombre:
 *                 type: string
 *               medico:
 *                 type: string
 *               detalles:
 *                 type: string
 *     responses:
 *       201:
 *         description: Receta creada
 */
router.post('/', optionalToken, recipesController.createRecipe);

/**
 * @swagger
 * /api/recipes/{id}:
 *   put:
 *     summary: Actualizar receta
 *     tags: [Recetas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Receta actualizada
 */
router.put('/:id', optionalToken, recipesController.updateRecipe);

/**
 * @swagger
 * /api/recipes/{id}/dispense:
 *   patch:
 *     summary: Marcar receta como dispensada / atendida
 *     tags: [Recetas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Receta atendida
 */
router.patch('/:id/dispense', optionalToken, recipesController.dispenseRecipe);

/**
 * @swagger
 * /api/recipes/{id}:
 *   delete:
 *     summary: Eliminar receta
 *     tags: [Recetas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Receta eliminada
 */
router.delete('/:id', optionalToken, recipesController.deleteRecipe);

module.exports = router;