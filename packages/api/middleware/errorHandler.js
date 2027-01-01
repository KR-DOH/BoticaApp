/**
 * Centralized error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('[Error Handler]', err.name, err.message);

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'El cuerpo JSON enviado no es válido',
    });
  }

  // Unique constraint -> 409 Conflict
  if (err.name === 'SequelizeUniqueConstraintError') {
    const errors = err.errors ? err.errors.map(e => ({ field: e.path, message: e.message })) : [];
    const firstField = errors[0]?.field || 'dato';
    return res.status(409).json({
      success: false,
      message: `Ya existe un registro con el mismo valor en "${firstField}"`,
      errors,
    });
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors ? err.errors.map(e => ({ field: e.path, message: e.message })) : [];
    return res.status(400).json({
      success: false,
      message: errors[0]?.message || 'Error de validación en los datos enviados',
      errors,
    });
  }

  // Foreign key error -> 400
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Referencia inválida a un registro relacionado que no existe',
    });
  }

  // PostgreSQL invalid input syntax (22P02), invalid datetime (22007), numeric out of range (22003)
  if (err.name === 'SequelizeDatabaseError') {
    const pgCode = err.parent?.code || err.original?.code;
    if (pgCode === '22P02' || pgCode === '22007' || pgCode === '22003') {
      return res.status(400).json({
        success: false,
        message: 'Uno de los parámetros o valores enviados tiene un formato inválido',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Error en la base de datos',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
