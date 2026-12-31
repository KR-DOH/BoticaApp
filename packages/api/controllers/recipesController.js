const { Op } = require('sequelize');
const { Recipe, User } = require('../models');

const getAllRecipes = async (req, res, next) => {
  try {
    const { estado, search } = req.query;
    const where = {};

    if (estado && estado !== 'Todas') {
      where.estado = estado;
    }

    if (search) {
      where[Op.or] = [
        { paciente_nombre: { [Op.iLike]: `%${search}%` } },
        { medico: { [Op.iLike]: `%${search}%` } },
        { diagnostico: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const recipes = await Recipe.findAll({
      where,
      include: [{ model: User, as: 'usuario', attributes: ['id', 'nombre', 'email'] }],
      order: [['fecha_emision', 'DESC']],
    });

    res.json({
      success: true,
      recipes,
    });
  } catch (error) {
    next(error);
  }
};

const getRecipeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id, {
      include: [{ model: User, as: 'usuario', attributes: ['id', 'nombre', 'email'] }],
    });

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receta no encontrada',
      });
    }

    res.json({
      success: true,
      recipe,
    });
  } catch (error) {
    next(error);
  }
};

const createRecipe = async (req, res, next) => {
  try {
    const {
      paciente_nombre,
      paciente_documento,
      medico,
      colegiatura_medico,
      diagnostico,
      detalles,
      fecha_emision,
      fecha_vencimiento,
      usuario_id,
    } = req.body;

    if (!paciente_nombre || !medico || !detalles) {
      return res.status(400).json({
        success: false,
        message: 'Paciente, médico y detalles de medicamentos son obligatorios',
      });
    }

    const recipe = await Recipe.create({
      usuario_id: usuario_id || (req.user ? req.user.id : null),
      paciente_nombre,
      paciente_documento,
      medico,
      colegiatura_medico,
      diagnostico,
      detalles,
      fecha_emision: fecha_emision || new Date(),
      fecha_vencimiento,
      estado: 'Pendiente',
    });

    res.status(201).json({
      success: true,
      message: 'Receta registrada exitosamente',
      recipe,
    });
  } catch (error) {
    next(error);
  }
};

const ALLOWED_RECIPE_FIELDS = [
  'paciente_nombre',
  'paciente_documento',
  'medico',
  'colegiatura_medico',
  'diagnostico',
  'detalles',
  'fecha_emision',
  'fecha_vencimiento',
  'estado',
];

const pickAllowed = (source, allowedKeys) => {
  const result = {};
  for (const key of allowedKeys) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

const updateRecipe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receta no encontrada',
      });
    }

    const payload = pickAllowed(req.body, ALLOWED_RECIPE_FIELDS);
    await recipe.update(payload);

    res.json({
      success: true,
      message: 'Receta actualizada exitosamente',
      recipe,
    });
  } catch (error) {
    next(error);
  }
};

const dispenseRecipe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receta no encontrada',
      });
    }

    if (recipe.estado === 'Atendida') {
      return res.status(400).json({
        success: false,
        message: 'Esta receta ya fue atendida previamente',
      });
    }

    await recipe.update({ estado: 'Atendida' });

    res.json({
      success: true,
      message: 'Receta marcada como Atendida/Despachada',
      recipe,
    });
  } catch (error) {
    next(error);
  }
};

const deleteRecipe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByPk(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Receta no encontrada',
      });
    }

    await recipe.destroy();

    res.json({
      success: true,
      message: 'Receta eliminada exitosamente',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  dispenseRecipe,
  deleteRecipe,
};
