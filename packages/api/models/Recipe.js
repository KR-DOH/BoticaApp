const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Recipe = sequelize.define('Recipe', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  paciente_nombre: {
    type: DataTypes.STRING(120),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del paciente es obligatorio' },
    },
  },
  paciente_documento: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  medico: {
    type: DataTypes.STRING(120),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del médico es obligatorio' },
    },
  },
  colegiatura_medico: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  diagnostico: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  detalles: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Los detalles de medicamentos y posología son obligatorios' },
    },
  },
  fecha_emision: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  fecha_vencimiento: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'Pendiente',
    validate: {
      isIn: {
        args: [['Pendiente', 'Atendida', 'Cancelada']],
        msg: 'Estado no válido',
      },
    },
  },
}, {
  tableName: 'recetas',
  timestamps: true,
});

module.exports = Recipe;