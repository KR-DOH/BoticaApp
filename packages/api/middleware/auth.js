const jwt = require('jsonwebtoken');
const User = require('../models/User');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Acceso no autorizado. Token no proporcionado.',
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Configuración de JWT_SECRET faltante en el servidor.',
      });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['contraseña_hash'] },
    });

    if (!user || !user.activo) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no válido o inactivo.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'La sesión ha expirado. Inicie sesión nuevamente.',
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Token inválido.',
      error: error.message,
    });
  }
};

const optionalToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const secret = process.env.JWT_SECRET;
      if (!secret) return next();
      const decoded = jwt.verify(token, secret);
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['contraseña_hash'] },
      });
      if (user && user.activo) {
        req.user = user;
      }
    }
  } catch (_) {}
  next();
};

module.exports = {
  verifyToken,
  optionalToken,
};
